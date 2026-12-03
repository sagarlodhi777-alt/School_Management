<?php

namespace App\Console\Commands;

use App\Models\GeneratedReport;
use App\Models\ScheduledReport;
use App\Services\NotificationCenterService;
use App\Services\Reporting\ReportCatalog;
use App\Services\Reporting\ReportExportService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Throwable;

class ProcessScheduledReports extends Command
{
    protected $signature = 'reports:process-scheduled';

    protected $description = 'Execute due scheduled reports and clean up expired report files';

    public function handle(ReportExportService $exportService, NotificationCenterService $notifications): int
    {
        // 1. Clean up expired generated report files
        $expired = GeneratedReport::query()
            ->where('status', 'completed')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->get();

        foreach ($expired as $item) {
            if ($item->file_path && Storage::disk($item->disk ?: 'local')->exists($item->file_path)) {
                Storage::disk($item->disk ?: 'local')->delete($item->file_path);
            }
            $item->update(['status' => 'expired', 'file_path' => null]);
        }

        // 2. Process due scheduled reports safely
        $dueSchedules = ScheduledReport::query()
            ->where('status', 'active')
            ->where(function ($q) {
                $q->whereNull('next_run_at')->orWhere('next_run_at', '<=', now());
            })
            ->get();

        $processed = 0;

        foreach ($dueSchedules as $schedule) {
            try {
                if (! ReportCatalog::canAccess($schedule->report_key, $schedule->recipient_type)) {
                    throw new \RuntimeException("Recipient role '{$schedule->recipient_type}' is not authorized for {$schedule->report_key}.");
                }

                $report = $exportService->exportToStorage(
                    $schedule->report_key,
                    $schedule->format,
                    'admin',
                    (int) ($schedule->created_by_admin_id ?: 1),
                    $schedule->filters ?? []
                );

                // Notify authorized recipients with secure download link
                foreach ($schedule->recipient_ids ?? [] as $recipientId) {
                    $notifications->dispatchToRecipient($schedule->recipient_type, (int) $recipientId, [
                        'title' => "Scheduled Report Ready: {$schedule->report_name}",
                        'message' => "Your {$schedule->frequency} report ({$report->format}) is ready for download.",
                        'category' => 'general',
                        'priority' => 'normal',
                        'channels' => ['in_app'],
                        'action_url' => "/reports/history/{$report->id}/download",
                    ]);
                }

                $nextRun = match ($schedule->frequency) {
                    'daily' => now()->addDay(),
                    'weekly' => now()->addWeek(),
                    'academic_year' => now()->addYear(),
                    default => now()->addMonth(),
                };

                $schedule->update([
                    'last_run_at' => now(),
                    'last_status' => 'completed',
                    'last_error' => null,
                    'next_run_at' => $nextRun,
                ]);
                $processed++;
            } catch (Throwable $e) {
                $schedule->update([
                    'last_run_at' => now(),
                    'last_status' => 'failed',
                    'last_error' => $e->getMessage(),
                ]);
            }
        }

        $this->info("Processed {$processed} scheduled report(s) and cleaned {$expired->count()} expired file(s).");

        return self::SUCCESS;
    }
}
