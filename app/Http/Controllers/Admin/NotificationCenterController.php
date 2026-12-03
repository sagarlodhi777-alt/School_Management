<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\SendExternalNotificationJob;
use App\Models\NotificationDeliveryLog;
use App\Models\NotificationProviderSetting;
use App\Models\NotificationTemplate;
use App\Models\ScheduledNotification;
use App\Services\NotificationCenterService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NotificationCenterController extends Controller
{
    public function __construct(
        private readonly NotificationCenterService $service
    ) {}

    public function dashboard(): Response
    {
        return Inertia::render('Admin/Notifications/Dashboard', [
            'stats' => $this->service->getDashboardStats(),
            'templates' => NotificationTemplate::orderBy('name')->get(),
            'providers' => $this->service->getMaskedProviderSettings(),
            'scheduled' => ScheduledNotification::latest()->take(20)->get(),
            'deliveryLogs' => NotificationDeliveryLog::latest()->take(30)->get(),
            'supportedVariables' => NotificationTemplate::SUPPORTED_VARIABLES,
        ]);
    }

    public function broadcast(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:3000'],
            'category' => ['required', 'string', 'max:30'],
            'priority' => ['required', Rule::in(['low', 'normal', 'high', 'critical'])],
            'target_audience' => ['required', Rule::in(['all', 'admins', 'teachers', 'students', 'parents', 'accountants'])],
            'scheduled_for' => ['nullable', 'date'],
        ]);

        if (! empty($validated['scheduled_for'])) {
            ScheduledNotification::create([
                'title' => $validated['title'],
                'message' => $validated['message'],
                'category' => $validated['category'],
                'priority' => $validated['priority'],
                'channel' => 'in_app',
                'target_audience' => $validated['target_audience'],
                'scheduled_for' => $validated['scheduled_for'],
                'status' => 'scheduled',
                'created_by_admin_id' => Auth::guard('admin')->id(),
            ]);

            return back()->with('status', 'Notification scheduled.');
        }

        $count = $this->service->broadcastToAudience($validated['target_audience'], $validated);

        return back()->with('status', "Broadcast queued/dispatched to {$count} recipient(s).");
    }

    public function storeTemplate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:140'],
            'code' => ['required', 'string', 'max:60', 'unique:notification_templates,code'],
            'channel' => ['required', Rule::in(['in_app', 'email', 'sms', 'whatsapp'])],
            'recipient_type' => ['required', Rule::in(['all', 'admin', 'teacher', 'student', 'parent', 'accountant'])],
            'subject' => ['nullable', 'string', 'max:200'],
            'body' => ['required', 'string', 'max:3000'],
            'is_active' => ['boolean'],
        ]);

        // Validate template variables
        $this->service->renderTemplate($validated['body'], []);

        NotificationTemplate::create($validated + ['version' => 1]);

        return back()->with('status', 'Notification template created.');
    }

    public function toggleTemplate(NotificationTemplate $template): RedirectResponse
    {
        $template->update(['is_active' => ! $template->is_active]);

        return back()->with('status', 'Template status updated.');
    }

    public function updateProvider(Request $request, string $channel): RedirectResponse
    {
        abort_unless(in_array($channel, ['email', 'sms', 'whatsapp'], true), 404);

        $validated = $request->validate([
            'provider_name' => ['required', 'string', 'max:60'],
            'is_enabled' => ['boolean'],
            'from_address' => ['nullable', 'email'],
            'sender_id' => ['nullable', 'string', 'max:30'],
            'dlt_entity_id' => ['nullable', 'string', 'max:60'],
            'phone_number_id' => ['nullable', 'string', 'max:60'],
            'business_account_id' => ['nullable', 'string', 'max:60'],
            'secret' => ['nullable', 'string', 'max:500'],
        ]);

        $setting = NotificationProviderSetting::firstOrCreate(['channel' => $channel]);
        $config = $setting->config ?? [];

        foreach (['from_address', 'sender_id', 'dlt_entity_id', 'phone_number_id', 'business_account_id'] as $k) {
            if (array_key_exists($k, $validated)) {
                $config[$k] = $validated[$k];
            }
        }

        if (! empty($validated['secret'])) {
            if ($channel === 'email') {
                $config['smtp_password'] = $validated['secret'];
            } elseif ($channel === 'sms') {
                $config['api_key'] = $validated['secret'];
            } else {
                $config['access_token'] = $validated['secret'];
            }
        }

        $setting->update([
            'provider_name' => $validated['provider_name'],
            'is_enabled' => $validated['is_enabled'] ?? false,
            'config' => $config,
        ]);

        return back()->with('status', ucfirst($channel) . ' provider settings saved securely.');
    }

    public function updateScheduledStatus(Request $request, ScheduledNotification $scheduled): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['scheduled', 'paused', 'cancelled'])],
        ]);

        $scheduled->update(['status' => $validated['status']]);

        return back()->with('status', 'Scheduled notification updated.');
    }

    public function retryDelivery(NotificationDeliveryLog $log): RedirectResponse
    {
        if ($log->status !== 'failed') {
            return back()->with('error', 'Only failed deliveries can be retried.');
        }

        $log->update(['status' => 'queued', 'queued_at' => now()]);
        SendExternalNotificationJob::dispatch($log->id, $log->subject ?: 'Notification', 'Retrying delivery.');

        return back()->with('status', 'Delivery re-queued.');
    }
}
