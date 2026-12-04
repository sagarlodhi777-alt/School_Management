<?php

namespace App\Jobs;

use App\Mail\SchoolNotificationMail;
use App\Models\NotificationDeliveryLog;
use App\Models\NotificationProviderSetting;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendExternalNotificationJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var array<int, int> */
    public array $backoff = [30, 120, 300];

    public function __construct(
        public readonly int $deliveryLogId,
        public readonly string $title,
        public readonly string $body,
        public readonly ?string $actionUrl = null
    ) {}

    public function handle(): void
    {
        $log = NotificationDeliveryLog::find($this->deliveryLogId);
        if (! $log || in_array($log->status, ['sent', 'delivered', 'cancelled'], true)) {
            return;
        }

        $log->update(['status' => 'processing']);
        $provider = NotificationProviderSetting::where('channel', $log->channel)->first();

        try {
            if ($log->channel === 'email') {
                if (! $log->recipient_contact) {
                    throw new \RuntimeException('Recipient email address is missing.');
                }

                // If custom SMTP is configured & enabled, we still dispatch via Laravel Mail
                Mail::to($log->recipient_contact)->send(
                    new SchoolNotificationMail($this->title, $this->body, 'SchoolOS', $this->actionUrl)
                );

                $log->update([
                    'status' => 'sent',
                    'sent_at' => now(),
                ]);

                return;
            }

            if ($log->channel === 'sms') {
                $cfg = $provider?->safeConfig() ?? [];
                if (! $provider || ! $provider->is_enabled || empty($cfg['api_key']) || empty($cfg['sender_id'])) {
                    throw new \RuntimeException('SMS provider is not configured.');
                }

                // Placeholder for real HTTP provider SDK integration when credentials are configured
                throw new \RuntimeException('SMS provider HTTP adapter requires live credentials verification.');
            }

            if ($log->channel === 'whatsapp') {
                $cfg = $provider?->safeConfig() ?? [];
                if (! $provider || ! $provider->is_enabled || empty($cfg['access_token']) || empty($cfg['phone_number_id'])) {
                    throw new \RuntimeException('WhatsApp Business API is not configured.');
                }

                throw new \RuntimeException('WhatsApp Cloud API requires Meta-approved template verification.');
            }
        } catch (Throwable $e) {
            $log->update([
                'status' => 'failed',
                'failure_reason' => $e->getMessage(),
                'retry_count' => $log->retry_count + 1,
                'failed_at' => now(),
            ]);
        }
    }
}
