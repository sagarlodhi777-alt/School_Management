<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\SchoolNotification;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(): Response
    {
        $notifications = SchoolNotification::query()
            ->where('status', 'active')
            ->whereIn('target_audience', ['all', 'teachers'])
            ->latest('published_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Teacher/Notifications', [
            'notifications' => $notifications,
        ]);
    }
}

