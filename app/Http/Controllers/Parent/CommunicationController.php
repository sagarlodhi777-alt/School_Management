<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Http\Requests\Parent\StoreTeacherMessageRequest;
use App\Models\ParentNotificationRead;
use App\Models\ParentTeacherMessage;
use App\Models\SchoolNotification;
use App\Services\ParentPortalService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CommunicationController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService
    ) {}

    public function notifications(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $readIds = $this->portalService->getReadNotificationIds($parent);
        $category = $request->string('category')->trim()->value();

        $notifications = $this->portalService->notificationQueryForParent($parent, $children)
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->latest('published_at')
            ->paginate(12)
            ->withQueryString()
            ->through(function (SchoolNotification $notification) use ($readIds) {
                $notification->setAttribute('is_read', in_array($notification->id, $readIds, true));

                return $notification;
            });

        return Inertia::render('Parent/Notifications', [
            'notifications' => $notifications,
            'unreadCount' => $this->portalService->notificationQueryForParent($parent, $children)
                ->whereNotIn('id', $readIds)
                ->count(),
            'filters' => [
                'category' => $category,
            ],
        ]);
    }

    public function markNotificationRead(SchoolNotification $notification): RedirectResponse
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);

        $visible = $this->portalService->notificationQueryForParent($parent, $children)
            ->where('id', $notification->id)
            ->exists();
        abort_unless($visible, 403);

        ParentNotificationRead::firstOrCreate(
            [
                'parent_id' => $parent->id,
                'school_notification_id' => $notification->id,
            ],
            ['read_at' => now()]
        );

        return back()->with('status', 'Notification marked as read.');
    }

    public function markAllNotificationsRead(): RedirectResponse
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $readIds = $this->portalService->getReadNotificationIds($parent);

        $unreadIds = $this->portalService->notificationQueryForParent($parent, $children)
            ->whereNotIn('id', $readIds)
            ->pluck('id');

        foreach ($unreadIds as $id) {
            ParentNotificationRead::firstOrCreate(
                [
                    'parent_id' => $parent->id,
                    'school_notification_id' => $id,
                ],
                ['read_at' => now()]
            );
        }

        return back()->with('status', 'All notifications marked as read.');
    }

    public function messages(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null
        );

        $teachers = $activeChild
            ? $this->portalService->getAuthorizedTeachers($activeChild)
            : ['classTeacher' => null, 'subjectTeachers' => collect()];

        $messages = ParentTeacherMessage::query()
            ->where('parent_id', $parent->id)
            ->when($activeChild, fn ($q) => $q->where('student_id', $activeChild->id))
            ->with(['student:id,name,admission_no', 'teacher:id,name,department'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Parent/Messages', [
            'children' => $children,
            'activeChild' => $activeChild,
            'classTeacher' => $teachers['classTeacher'],
            'subjectTeachers' => $teachers['subjectTeachers'],
            'messages' => $messages,
        ]);
    }

    public function storeMessage(StoreTeacherMessageRequest $request): RedirectResponse
    {
        $parent = Auth::guard('parent')->user();
        $student = $this->portalService->resolveAuthorizedChild($parent, (int) $request->integer('student_id'));
        $teacherId = (int) $request->integer('teacher_id');

        // Verify the teacher is actually assigned to this child's class/section
        $teachers = $this->portalService->getAuthorizedTeachers($student);
        $allowedTeacherIds = collect([
            $teachers['classTeacher']?->teacher_id,
            ...$teachers['subjectTeachers']->pluck('teacher_id')->all(),
        ])->filter()->unique()->values()->all();

        abort_unless(
            in_array($teacherId, $allowedTeacherIds, true),
            403,
            'You can only contact teachers assigned to your child.'
        );

        ParentTeacherMessage::create([
            'parent_id' => $parent->id,
            'student_id' => $student->id,
            'teacher_id' => $teacherId,
            'subject' => $request->string('subject')->value(),
            'message' => $request->string('message')->value(),
            'status' => 'open',
        ]);

        return back()->with('status', 'Message sent to the assigned teacher.');
    }

    public function events(): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);

        $events = $this->portalService->notificationQueryForParent($parent, $children)
            ->whereIn('category', ['event', 'holiday', 'exam', 'announcement', 'general'])
            ->latest('published_at')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Parent/Events', [
            'events' => $events,
        ]);
    }
}
