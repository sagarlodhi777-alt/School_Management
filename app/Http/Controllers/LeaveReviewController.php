<?php

namespace App\Http\Controllers;

use App\Models\StudentLeaveRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class LeaveReviewController extends Controller
{
    public function reviewByAdmin(Request $request, StudentLeaveRequest $leaveRequest): RedirectResponse
    {
        $admin = Auth::guard('admin')->user();
        abort_unless($admin, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'reviewer_remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        $leaveRequest->update([
            'status' => $validated['status'],
            'reviewed_by_admin_id' => $admin->id,
            'reviewer_remarks' => $validated['reviewer_remarks'] ?? null,
            'reviewed_at' => now(),
        ]);

        return back()->with('status', "Leave request {$validated['status']}.");
    }

    public function reviewByTeacher(Request $request, StudentLeaveRequest $leaveRequest): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless($teacher, 403);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['approved', 'rejected'])],
            'reviewer_remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        $leaveRequest->update([
            'status' => $validated['status'],
            'reviewed_by_teacher_id' => $teacher->id,
            'reviewer_remarks' => $validated['reviewer_remarks'] ?? null,
            'reviewed_at' => now(),
        ]);

        return back()->with('status', "Leave request {$validated['status']}.");
    }
}
