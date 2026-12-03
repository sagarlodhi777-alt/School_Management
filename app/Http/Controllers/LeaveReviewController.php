<?php

namespace App\Http\Controllers;

use App\Models\StudentEnrollment;
use App\Models\StudentLeaveRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LeaveReviewController extends Controller
{
    public function indexForAdmin(Request $request): Response
    {
        $status = $request->string('status')->value();

        $requests = StudentLeaveRequest::query()
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->with([
                'student:id,name,admission_no',
                'parent:id,name,email,phone',
                'reviewedByAdmin:id,name',
                'reviewedByTeacher:id,name',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/LeaveRequests', [
            'leaveRequests' => $requests,
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function indexForTeacher(Request $request): Response
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless($teacher, 403);

        $status = $request->string('status')->value();

        $sectionPairs = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->get(['academic_year_id', 'school_class_id', 'section_id'])
            ->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id])
            ->merge(
                $teacher->classTeacherAssignments()
                    ->where('status', 'active')
                    ->get(['academic_year_id', 'school_class_id', 'section_id'])
                    ->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id])
            )
            ->unique(fn ($p) => implode('-', $p))
            ->values();

        $studentIds = collect();
        if ($sectionPairs->isNotEmpty()) {
            $studentIds = StudentEnrollment::query()
                ->where('status', 'enrolled')
                ->where(function ($query) use ($sectionPairs) {
                    foreach ($sectionPairs as [$yearId, $classId, $sectionId]) {
                        $query->orWhere(function ($q) use ($yearId, $classId, $sectionId) {
                            $q->where('academic_year_id', $yearId)
                                ->where('school_class_id', $classId)
                                ->where('section_id', $sectionId);
                        });
                    }
                })
                ->pluck('student_id')
                ->unique();
        }

        $requests = StudentLeaveRequest::query()
            ->whereIn('student_id', $studentIds->isEmpty() ? [-1] : $studentIds)
            ->when($status && $status !== 'all', fn ($q) => $q->where('status', $status))
            ->with([
                'student:id,name,admission_no',
                'parent:id,name,email,phone',
                'reviewedByAdmin:id,name',
                'reviewedByTeacher:id,name',
            ])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Teacher/LeaveRequests', [
            'leaveRequests' => $requests,
            'filters' => [
                'status' => $status ?: 'all',
            ],
        ]);
    }

    public function downloadAttachment(StudentLeaveRequest $leaveRequest): StreamedResponse
    {
        abort_unless($leaveRequest->attachment_path && Storage::disk('public')->exists($leaveRequest->attachment_path), 404);

        return Storage::disk('public')->download(
            $leaveRequest->attachment_path,
            $leaveRequest->attachment_name ?: basename($leaveRequest->attachment_path)
        );
    }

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
