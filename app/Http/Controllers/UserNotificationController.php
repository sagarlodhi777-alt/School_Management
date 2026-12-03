<?php

namespace App\Http\Controllers;

use App\Models\NotificationPreference;
use App\Models\UserNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class UserNotificationController extends Controller
{
    private function resolveActor(): array
    {
        foreach (['admin', 'teacher', 'student', 'parent', 'accountant'] as $guard) {
            if (Auth::guard($guard)->check()) {
                return [$guard, (int) Auth::guard($guard)->id()];
            }
        }

        abort(403);
    }

    public function inbox(Request $request): Response
    {
        [$type, $id] = $this->resolveActor();
        $search = $request->string('search')->trim()->value();
        $category = $request->string('category')->trim()->value();

        $notifications = UserNotification::query()
            ->where('recipient_type', $type)
            ->where('recipient_id', $id)
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('title', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            }))
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $preferences = NotificationPreference::query()
            ->where('user_type', $type)
            ->where('user_id', $id)
            ->get()
            ->keyBy('category');

        return Inertia::render('Notifications/Inbox', [
            'panel' => $type,
            'notifications' => $notifications,
            'preferences' => $preferences,
            'categories' => NotificationPreference::CATEGORIES,
            'filters' => ['search' => $search, 'category' => $category],
        ]);
    }

    public function markRead(UserNotification $notification): RedirectResponse
    {
        [$type, $id] = $this->resolveActor();
        abort_unless($notification->recipient_type === $type && (int) $notification->recipient_id === $id, 403);

        $notification->update(['is_read' => true, 'read_at' => now()]);

        return back();
    }

    public function markUnread(UserNotification $notification): RedirectResponse
    {
        [$type, $id] = $this->resolveActor();
        abort_unless($notification->recipient_type === $type && (int) $notification->recipient_id === $id, 403);

        $notification->update(['is_read' => false, 'read_at' => null]);

        return back();
    }

    public function markAllRead(): RedirectResponse
    {
        [$type, $id] = $this->resolveActor();

        UserNotification::query()
            ->where('recipient_type', $type)
            ->where('recipient_id', $id)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);

        return back()->with('status', 'All notifications marked as read.');
    }

    public function destroy(UserNotification $notification): RedirectResponse
    {
        [$type, $id] = $this->resolveActor();
        abort_unless($notification->recipient_type === $type && (int) $notification->recipient_id === $id, 403);

        $notification->delete();

        return back()->with('status', 'Notification deleted.');
    }

    public function savePreference(Request $request): RedirectResponse
    {
        [$type, $id] = $this->resolveActor();

        $validated = $request->validate([
            'category' => ['required', 'string', 'max:30'],
            'in_app_enabled' => ['boolean'],
            'email_enabled' => ['boolean'],
            'sms_enabled' => ['boolean'],
            'whatsapp_enabled' => ['boolean'],
        ]);

        NotificationPreference::updateOrCreate(
            ['user_type' => $type, 'user_id' => $id, 'category' => $validated['category']],
            [
                'in_app_enabled' => $validated['in_app_enabled'] ?? true,
                'email_enabled' => $validated['email_enabled'] ?? false,
                'sms_enabled' => $validated['sms_enabled'] ?? false,
                'whatsapp_enabled' => $validated['whatsapp_enabled'] ?? false,
            ]
        );

        return back()->with('status', 'Notification preferences saved.');
    }
}
