<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Http\Requests\Parent\StoreLeaveRequest;
use App\Models\StudentLeaveRequest;
use App\Services\ParentPortalService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LeaveRequestController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService
    ) {}

    public function index(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null
        );

        $requests = StudentLeaveRequest::query()
            ->where('parent_id', $parent->id)
            ->when($activeChild, fn ($q) => $q->where('student_id', $activeChild->id))
            ->with([
                'student:id,name,admission_no',
                'reviewedByAdmin:id,name',
                'reviewedByTeacher:id,name',
            ])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Parent/LeaveRequests', [
            'children' => $children,
            'activeChild' => $activeChild,
            'leaveRequests' => $requests,
        ]);
    }

    public function store(StoreLeaveRequest $request): RedirectResponse
    {
        $parent = Auth::guard('parent')->user();
        $student = $this->portalService->resolveAuthorizedChild(
            $parent,
            (int) $request->integer('student_id'),
            'can_apply_leave'
        );

        $attachmentPath = null;
        $attachmentName = null;

        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentPath = $file->store("leave-attachments/{$student->id}", 'local');
            $attachmentName = $file->getClientOriginalName();
        }

        // Submitting a leave request NEVER auto-marks StudentAttendance.
        StudentLeaveRequest::create([
            'student_id' => $student->id,
            'parent_id' => $parent->id,
            'leave_type' => $request->string('leave_type')->value(),
            'start_date' => $request->string('start_date')->value(),
            'end_date' => $request->string('end_date')->value(),
            'reason' => $request->string('reason')->value(),
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'status' => 'pending',
        ]);

        return back()->with('status', 'Leave request submitted and pending review.');
    }

    public function cancel(StudentLeaveRequest $leaveRequest): RedirectResponse
    {
        $parent = Auth::guard('parent')->user();
        abort_unless((int) $leaveRequest->parent_id === (int) $parent->id, 403);
        $this->portalService->resolveAuthorizedChild($parent, (int) $leaveRequest->student_id);

        if ($leaveRequest->status !== 'pending') {
            return back()->with('error', 'Only pending leave requests can be cancelled.');
        }

        $leaveRequest->update(['status' => 'cancelled']);

        return back()->with('status', 'Leave request cancelled.');
    }

    public function downloadAttachment(StudentLeaveRequest $leaveRequest): StreamedResponse
    {
        $parent = Auth::guard('parent')->user();
        abort_unless((int) $leaveRequest->parent_id === (int) $parent->id, 403);
        $this->portalService->resolveAuthorizedChild($parent, (int) $leaveRequest->student_id);

        abort_unless($leaveRequest->attachment_path && Storage::disk('local')->exists($leaveRequest->attachment_path), 404);

        return Storage::disk('local')->download(
            $leaveRequest->attachment_path,
            $leaveRequest->attachment_name ?: basename($leaveRequest->attachment_path)
        );
    }
}
