<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Homework\ReviewSubmissionRequest;
use App\Http\Requests\Homework\StoreHomeworkRequest;
use App\Models\Homework;
use App\Models\HomeworkSubmission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HomeworkController extends Controller
{
    public function index(): Response
    {
        $teacher = Auth::guard('teacher')->user();

        $homeworks = Homework::query()
            ->where('teacher_id', $teacher->id)
            ->with(['schoolClass:id,name', 'section:id,name', 'subject:id,name,code'])
            ->withCount('submissions')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $assignments = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name', 'subject:id,name,code'])
            ->get();

        return Inertia::render('Teacher/Homework/Index', [
            'homeworks' => $homeworks,
            'assignments' => $assignments,
        ]);
    }

    public function store(StoreHomeworkRequest $request): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        $data = $request->validated();

        $assigned = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->where('academic_year_id', $data['academic_year_id'])
            ->where('school_class_id', $data['school_class_id'])
            ->where('section_id', $data['section_id'])
            ->where('subject_id', $data['subject_id'])
            ->exists();

        abort_unless($assigned, 403, 'You are not assigned to teach this subject in the selected class/section.');

        $attachmentPath = null;
        $attachmentName = null;
        if ($request->hasFile('attachment')) {
            $file = $request->file('attachment');
            $attachmentPath = $file->store('homework-attachments', 'local');
            $attachmentName = $file->getClientOriginalName();
        }

        Homework::create([
            'academic_year_id' => $data['academic_year_id'],
            'school_class_id' => $data['school_class_id'],
            'section_id' => $data['section_id'],
            'subject_id' => $data['subject_id'],
            'teacher_id' => $teacher->id,
            'title' => $data['title'],
            'description' => $data['description'],
            'assigned_date' => $data['assigned_date'],
            'submission_date' => $data['submission_date'],
            'attachment_path' => $attachmentPath,
            'attachment_name' => $attachmentName,
            'status' => $data['status'],
        ]);

        return back()->with('status', 'Homework published successfully.');
    }

    public function show(Homework $homework): Response
    {
        abort_unless($homework->teacher_id === Auth::guard('teacher')->id(), 403);

        $homework->load([
            'schoolClass:id,name',
            'section:id,name',
            'subject:id,name,code',
            'submissions' => fn ($q) => $q->with('student:id,name,admission_no')->latest('submitted_at'),
        ]);

        return Inertia::render('Teacher/Homework/Show', [
            'homework' => $homework,
        ]);
    }

    public function reviewSubmission(ReviewSubmissionRequest $request, Homework $homework, HomeworkSubmission $submission): RedirectResponse
    {
        abort_unless($homework->teacher_id === Auth::guard('teacher')->id(), 403);
        abort_unless($submission->homework_id === $homework->id, 404);

        $submission->update([
            'teacher_remarks' => $request->input('teacher_remarks'),
            'marks' => $request->input('marks'),
            'status' => 'reviewed',
        ]);

        return back()->with('status', 'Submission reviewed successfully.');
    }

    public function downloadSubmission(Homework $homework, HomeworkSubmission $submission): StreamedResponse
    {
        abort_unless($homework->teacher_id === Auth::guard('teacher')->id(), 403);
        abort_unless($submission->homework_id === $homework->id, 404);
        abort_unless($submission->attachment_path && Storage::disk('local')->exists($submission->attachment_path), 404);

        return Storage::disk('local')->download($submission->attachment_path, $submission->attachment_name);
    }

    public function destroy(Homework $homework): RedirectResponse
    {
        abort_unless($homework->teacher_id === Auth::guard('teacher')->id(), 403);

        if ($homework->attachment_path && Storage::disk('local')->exists($homework->attachment_path)) {
            Storage::disk('local')->delete($homework->attachment_path);
        }

        $homework->delete();

        return redirect()->route('teacher.homework.index')->with('status', 'Homework deleted successfully.');
    }
}

