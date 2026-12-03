<?php

namespace App\Console\Commands;

use App\Models\LibraryIssue;
use App\Models\ScheduledNotification;
use App\Models\StudentFee;
use App\Services\NotificationCenterService;
use Illuminate\Console\Command;

class ProcessScheduledNotifications extends Command
{
    protected $signature = 'notifications:process-scheduled';

    protected $description = 'Process due scheduled notifications and automated overdue reminders without duplicates';

    public function handle(NotificationCenterService $service): int
    {
        $due = ScheduledNotification::query()
            ->where('status', 'scheduled')
            ->where('scheduled_for', '<=', now())
            ->get();

        foreach ($due as $item) {
            $service->broadcastToAudience($item->target_audience, [
                'title' => $item->title,
                'message' => $item->message,
                'category' => $item->category,
                'priority' => $item->priority,
                'channels' => $item->channel !== 'in_app' ? [$item->channel] : [],
            ]);

            $item->update([
                'status' => 'executed',
                'executed_at' => now(),
            ]);
        }

        // Automated daily overdue library reminders (deduped per day)
        $today = now()->toDateString();
        $overdueIssues = LibraryIssue::query()
            ->whereIn('status', ['issued', 'overdue'])
            ->whereDate('due_date', '<', $today)
            ->with(['book:id,title', 'membership'])
            ->get();

        foreach ($overdueIssues as $issue) {
            $dedupeKey = "lib-overdue-{$issue->id}-{$today}";
            if (ScheduledNotification::where('dedupe_key', $dedupeKey)->exists()) {
                continue;
            }

            $m = $issue->membership;
            if (! $m) {
                continue;
            }

            $recipientType = $m->student_id ? 'student' : ($m->teacher_id ? 'teacher' : null);
            $recipientId = $m->student_id ?? $m->teacher_id;

            if ($recipientType && $recipientId) {
                $service->dispatchToRecipient($recipientType, (int) $recipientId, [
                    'title' => 'Overdue Library Book Reminder',
                    'message' => "Please return '{$issue->book?->title}' (was due {$issue->due_date->format('Y-m-d')}).",
                    'category' => 'library',
                    'priority' => 'high',
                    'related_module' => 'library',
                    'related_id' => $issue->id,
                    'action_url' => "/{$recipientType}/library",
                ]);

                ScheduledNotification::create([
                    'title' => 'Overdue Library Book Reminder',
                    'message' => "Issue #{$issue->id}",
                    'category' => 'library',
                    'priority' => 'high',
                    'channel' => 'in_app',
                    'target_audience' => $recipientType . 's',
                    'scheduled_for' => now(),
                    'status' => 'executed',
                    'executed_at' => now(),
                    'dedupe_key' => $dedupeKey,
                ]);
            }
        }

        // Automated daily fee due reminders for overdue student fees
        $overdueFees = StudentFee::query()
            ->whereIn('status', ['pending', 'partial'])
            ->whereNotNull('due_date')
            ->whereDate('due_date', '<', $today)
            ->with('student.parents')
            ->take(50)
            ->get();

        foreach ($overdueFees as $fee) {
            $dedupeKey = "fee-overdue-{$fee->id}-{$today}";
            if (ScheduledNotification::where('dedupe_key', $dedupeKey)->exists()) {
                continue;
            }

            $service->dispatchToRecipient('student', (int) $fee->student_id, [
                'title' => 'Fee Due Reminder',
                'message' => "{$fee->title} (Balance: \${$fee->balance_amount}) was due on {$fee->due_date->format('Y-m-d')}.",
                'category' => 'fees',
                'priority' => 'high',
                'related_module' => 'fees',
                'related_id' => $fee->id,
                'action_url' => '/student/fees',
            ]);

            foreach ($fee->student?->parents ?? [] as $parent) {
                $service->dispatchToRecipient('parent', (int) $parent->id, [
                    'title' => 'Child Fee Due Reminder',
                    'message' => "{$fee->student->name}: {$fee->title} (Balance: \${$fee->balance_amount}) is overdue.",
                    'category' => 'fees',
                    'priority' => 'high',
                    'related_module' => 'fees',
                    'related_id' => $fee->id,
                    'action_url' => "/parent/fees?student_id={$fee->student_id}",
                ]);
            }

            ScheduledNotification::create([
                'title' => 'Fee Due Reminder',
                'message' => "Fee #{$fee->id}",
                'category' => 'fees',
                'priority' => 'high',
                'channel' => 'in_app',
                'target_audience' => 'students',
                'scheduled_for' => now(),
                'status' => 'executed',
                'executed_at' => now(),
                'dedupe_key' => $dedupeKey,
            ]);
        }

        return self::SUCCESS;
    }
}
