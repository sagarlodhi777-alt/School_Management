<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SchoolClass;
use App\Models\SchoolNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Notifications/Index', [
            'notifications' => SchoolNotification::query()
                ->with(['schoolClass:id,name', 'section:id,name', 'sentByAdmin:id,name'])
                ->latest('published_at')
                ->paginate(10)
                ->withQueryString(),
            'classes' => SchoolClass::query()
                ->where('status', 'active')
                ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->orderBy('numeric_level')
                ->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'message' => ['required', 'string', 'max:3000'],
            'category' => ['required', Rule::in(['general', 'homework', 'exam', 'attendance', 'fee'])],
            'target_audience' => ['required', Rule::in(['all', 'students', 'teachers', 'class'])],
            'school_class_id' => ['nullable', 'required_if:target_audience,class', 'exists:school_classes,id'],
            'section_id' => [
                'nullable',
                Rule::exists('sections', 'id')->where(function ($query) use ($request): void {
                    if ($request->filled('school_class_id')) {
                        $query->where('school_class_id', $request->input('school_class_id'));
                    }
                }),
            ],
        ]);

        SchoolNotification::create([
            'title' => $data['title'],
            'message' => $data['message'],
            'category' => $data['category'],
            'target_audience' => $data['target_audience'],
            'school_class_id' => $data['target_audience'] === 'class' ? $data['school_class_id'] : null,
            'section_id' => $data['target_audience'] === 'class' ? ($data['section_id'] ?? null) : null,
            'sent_by_admin_id' => Auth::guard('admin')->id(),
            'published_at' => now(),
            'status' => 'active',
        ]);

        return back()->with('status', 'Notification broadcast sent successfully.');
    }

    public function destroy(SchoolNotification $notification): RedirectResponse
    {
        $notification->delete();

        return back()->with('status', 'Notification deleted.');
    }
}

