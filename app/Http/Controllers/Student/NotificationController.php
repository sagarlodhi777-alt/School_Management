<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\SchoolNotification;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(): Response
    {
        $student = Auth::guard('student')->user();
        $enrollment = $student->enrollments()->where('status', 'enrolled')->latest()->first();

        $notifications = SchoolNotification::query()
            ->where('status', 'active')
            ->where(function ($query) use ($enrollment) {
                $query->whereIn('target_audience', ['all', 'students']);

                if ($enrollment) {
                    $query->orWhere(function ($q) use ($enrollment) {
                        $q->where('target_audience', 'class')
                            ->where('school_class_id', $enrollment->school_class_id)
                            ->where(function ($sq) use ($enrollment) {
                                $sq->whereNull('section_id')
                                    ->orWhere('section_id', $enrollment->section_id);
                            });
                    });
                }
            })
            ->latest('published_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Student/Notifications', [
            'notifications' => $notifications,
        ]);
    }
}

