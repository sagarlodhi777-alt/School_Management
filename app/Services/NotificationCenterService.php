<?php

namespace App\Services;

use App\Jobs\SendExternalNotificationJob;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\NotificationDeliveryLog;
use App\Models\NotificationPreference;
use App\Models\NotificationProviderSetting;
use App\Models\NotificationTemplate;
use App\Models\ParentAccount;
use App\Models\ScheduledNotification;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\UserNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class NotificationCenterService
{
    /**
     * Render a template string safely by escaping values and validating supported placeholders.
     *
     * @throws ValidationException
     */
    public function renderTemplate(string $template, array $variables = []): string
    {
        preg_match_all('/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/', $template, $matches);
        $used = array_unique($matches[1] ?? []);

        foreach ($used as $var) {
            if (! in_array($var, NotificationTemplate::SUPPORTED_VARIABLES, true)) {
                throw ValidationException::withMessages([
                    'body' => "Unsupported template variable '{{{$var}}}'.",
                ]);
            }
        }

        return preg_replace_callback('/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/', function ($m) use ($variables) {
            $key = $m[1];

            return e((string) ($variables[$key] ?? ''));
        }, $template) ?? $template;
    }

    /**
     * Resolve recipient contact info (email & phone) safely.
     */
    public function resolveRecipientContact(string $type, int $id): array
    {
        $model = match ($type) {
            'admin' => Admin::find($id),
            'teacher' => Teacher::find($id),
            'student' => Student::find($id),
            'parent' => ParentAccount::find($id),
            'accountant' => Accountant::find($id),
            default => null,
        };

        return [
            'email' => $model?->email,
            'phone' => $model?->phone ?? $model?->mobile_number ?? null,
        ];
    }

    /**
     * Dispatch an in-app notification and optional queued external channels respecting user preferences.
     */
    public function dispatchToRecipient(string $recipientType, int $recipientId, array $payload): ?UserNotification
    {
        $category = $payload['category'] ?? 'general';
        $priority = $payload['priority'] ?? 'normal';
        $isCritical = $priority === 'critical';

        $pref = NotificationPreference::query()
            ->where('user_type', $recipientType)
            ->where('user_id', $recipientId)
            ->where('category', $category)
            ->first();

        $inAppEnabled = $isCritical || ($pref ? $pref->in_app_enabled : true);
        $emailEnabled = $pref ? $pref->email_enabled : false;
        $smsEnabled = $pref ? $pref->sms_enabled : false;
        $whatsappEnabled = $pref ? $pref->whatsapp_enabled : false;

        $notification = null;

        if ($inAppEnabled) {
            $notification = UserNotification::create([
                'recipient_type' => $recipientType,
                'recipient_id' => $recipientId,
                'title' => $payload['title'],
                'message' => $payload['message'],
                'category' => $category,
                'priority' => $priority,
                'related_module' => $payload['related_module'] ?? null,
                'related_id' => $payload['related_id'] ?? null,
                'action_url' => $payload['action_url'] ?? null,
                'is_read' => false,
            ]);

            NotificationDeliveryLog::create([
                'user_notification_id' => $notification->id,
                'recipient_type' => $recipientType,
                'recipient_id' => $recipientId,
                'channel' => 'in_app',
                'provider' => 'database',
                'subject' => $payload['title'],
                'status' => 'sent',
                'queued_at' => now(),
                'sent_at' => now(),
            ]);
        }

        $contact = $this->resolveRecipientContact($recipientType, $recipientId);
        $requestedChannels = $payload['channels'] ?? [];

        $externalChannels = [
            'email' => ($emailEnabled || in_array('email', $requestedChannels, true)) ? $contact['email'] : null,
            'sms' => ($smsEnabled || in_array('sms', $requestedChannels, true)) ? $contact['phone'] : null,
            'whatsapp' => ($whatsappEnabled || in_array('whatsapp', $requestedChannels, true)) ? $contact['phone'] : null,
        ];

        foreach ($externalChannels as $channel => $targetContact) {
            if (! $targetContact) {
                continue;
            }

            $provider = NotificationProviderSetting::where('channel', $channel)->first();
            if (! $provider || ! $provider->is_enabled) {
                continue;
            }

            $log = NotificationDeliveryLog::create([
                'user_notification_id' => $notification?->id,
                'recipient_type' => $recipientType,
                'recipient_id' => $recipientId,
                'recipient_contact' => $targetContact,
                'channel' => $channel,
                'provider' => $provider->provider_name,
                'subject' => $payload['title'],
                'status' => 'queued',
                'queued_at' => now(),
            ]);

            SendExternalNotificationJob::dispatch(
                $log->id,
                $payload['title'],
                $payload['message'],
                $payload['action_url'] ?? null
            );
        }

        return $notification;
    }

    /**
     * Broadcast notification to an audience group without blocking the main request on external HTTP.
     */
    public function broadcastToAudience(string $audience, array $payload): int
    {
        $targets = [];

        if (in_array($audience, ['all', 'admins'], true)) {
            foreach (Admin::where('status', 'active')->pluck('id') as $id) {
                $targets[] = ['admin', $id];
            }
        }
        if (in_array($audience, ['all', 'teachers'], true)) {
            foreach (Teacher::where('status', 'active')->pluck('id') as $id) {
                $targets[] = ['teacher', $id];
            }
        }
        if (in_array($audience, ['all', 'students'], true)) {
            foreach (Student::where('status', 'active')->pluck('id') as $id) {
                $targets[] = ['student', $id];
            }
        }
        if (in_array($audience, ['all', 'parents'], true)) {
            foreach (ParentAccount::where('status', 'active')->pluck('id') as $id) {
                $targets[] = ['parent', $id];
            }
        }
        if (in_array($audience, ['all', 'accountants'], true)) {
            foreach (Accountant::where('status', 'active')->pluck('id') as $id) {
                $targets[] = ['accountant', $id];
            }
        }

        foreach ($targets as [$type, $id]) {
            $this->dispatchToRecipient($type, (int) $id, $payload);
        }

        return count($targets);
    }

    public function getDashboardStats(): array
    {
        $channelCounts = NotificationDeliveryLog::query()
            ->selectRaw('channel, COUNT(*) as total')
            ->groupBy('channel')
            ->pluck('total', 'channel');

        $statusCounts = NotificationDeliveryLog::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return [
            'totalNotifications' => UserNotification::count(),
            'unreadNotifications' => UserNotification::where('is_read', false)->count(),
            'readNotifications' => UserNotification::where('is_read', true)->count(),
            'sentNotifications' => (int) ($statusCounts['sent'] ?? 0) + (int) ($statusCounts['delivered'] ?? 0),
            'failedNotifications' => (int) ($statusCounts['failed'] ?? 0),
            'pendingNotifications' => (int) ($statusCounts['queued'] ?? 0) + (int) ($statusCounts['processing'] ?? 0),
            'scheduledNotifications' => ScheduledNotification::where('status', 'scheduled')->count(),
            'inAppCount' => (int) ($channelCounts['in_app'] ?? 0),
            'emailCount' => (int) ($channelCounts['email'] ?? 0),
            'smsCount' => (int) ($channelCounts['sms'] ?? 0),
            'whatsappCount' => (int) ($channelCounts['whatsapp'] ?? 0),
        ];
    }

    /**
     * Return provider settings with secrets strictly masked.
     */
    public function getMaskedProviderSettings(): array
    {
        $channels = ['email', 'sms', 'whatsapp'];
        $result = [];

        foreach ($channels as $ch) {
            $row = NotificationProviderSetting::firstOrCreate(
                ['channel' => $ch],
                ['provider_name' => $ch === 'email' ? 'smtp' : 'unconfigured', 'is_enabled' => false, 'config' => []]
            );
            $cfg = $row->safeConfig();
            $result[$ch] = [
                'channel' => $ch,
                'provider_name' => $row->provider_name,
                'is_enabled' => (bool) $row->is_enabled,
                'from_address' => $cfg['from_address'] ?? '',
                'sender_id' => $cfg['sender_id'] ?? '',
                'dlt_entity_id' => $cfg['dlt_entity_id'] ?? '',
                'phone_number_id' => $cfg['phone_number_id'] ?? '',
                'business_account_id' => $cfg['business_account_id'] ?? '',
                'has_secret' => ! empty($cfg['api_key']) || ! empty($cfg['access_token']) || ! empty($cfg['smtp_password']),
            ];
        }

        return $result;
    }
}
