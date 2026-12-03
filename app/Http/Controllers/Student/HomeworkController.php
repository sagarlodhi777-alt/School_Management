<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Requests\Homework\SubmitHomeworkRequest;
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
        $student = Auth::guard('student')->user();
        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->latest()
            ->first();

        $homeworks = collect();

        if ($enrollment) {
            $homeworks = Homework::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'published')
                ->with([
                    'subject:id,name,code',
                    'teacher:id,name',
                    'submissions' => fn ($q) => $q->where('student_id', $student->id),
                ])
                ->latest('assigned_date')
                ->get();
        }

        return Inertia::render('Student/Homework', [
            'homeworks' => $homeworks,
            'enrolled' => (bool) $enrollment,
        ]);
    }

    public function submit(SubmitHomeworkRequest $request, Homework $homework): RedirectResponse
    {
        $student = Auth::guard('student')->user();

        $enrolled = $student->enrollments()
            ->where('status', 'enrolled')
            ->where('academic_year_id', $homework->academic_year_id)
            ->where('school_class_id', $homework->school_class_id)
            ->where('section_id', $homework->section_id)
            ->exists();

        abort_unless($enrolled && $homework->status === 'published', 403, 'You cannot submit this homework.');

        $existing = HomeworkSubmission::where('homework_id', $homework->id)
            ->where('student_id', $student->id)
            ->first();

        $attachmentPath = $existing?->attachment_path;
        $attachmentName = $existing?->attachment_name;

        if ($request->hasFile('attachment')) {
            if ($attachmentPath) {
                Storage::disk('local')->delete($attachmentPath);
            }
            $file = $request->file('attachment');
            $attachmentPath = $file->store("homework-submissions/{$homework->id}", 'local');
            $attachmentName = $file->getClientOriginalName();
        }

        $isLate = now()->toDateString() > $homework->submission_date->format('Y-m-d');

        HomeworkSubmission::updateOrCreate(
            [
                'homework_id' => $homework->id,
                'student_id' => $student->id,
            ],
            [
                'submission_text' => $request->input('submission_text'),
                'attachment_path' => $attachmentPath,
                'attachment_name' => $attachmentName,
                'submitted_at' => now(),
                'status' => $isLate ? 'late' : 'submitted',
            ],
        );

        return back()->with('status', 'Homework submitted successfully.');
    }

    public function downloadAttachment(Homework $homework): StreamedResponse
    {
        $student = Auth::guard('student')->user();

        $enrolled = $student->enrollments()
            ->where('status', 'enrolled')
            ->where('academic_year_id', $homework->academic_year_id)
            ->where('school_class_id', $homework->school_class_id)
            ->where('section_id', $homework->section_id)
            ->exists();

        abort_unless($enrolled && $homework->status === 'published', 403);
        abort_unless($homework->attachment_path && Storage::disk('local')->exists($homework->attachment_path), 404);

        return Storage::disk('local')->download($homework->attachment_path, $homework->attachment_name);
    }
}
