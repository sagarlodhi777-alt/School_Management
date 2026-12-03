<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Exam\SaveExamMarksRequest;
use App\Models\ExamMark;
use App\Models\ExamSchedule;
use App\Models\GradeScale;
use App\Models\StudentEnrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function index(): Response
    {
        $teacher = Auth::guard('teacher')->user();

        $schedules = ExamSchedule::query()
            ->where('teacher_id', $teacher->id)
            ->with([
                'examination:id,name,academic_year_id,results_published',
                'schoolClass:id,name',
                'section:id,name',
                'subject:id,name,code',
            ])
            ->orderBy('exam_date')
            ->get();

        return Inertia::render('Teacher/Exams/Index', [
            'schedules' => $schedules,
        ]);
    }

    public function showMarks(ExamSchedule $schedule): Response
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless((int) $schedule->teacher_id === (int) $teacher->id, 403);

        $schedule->load(['examination:id,name,academic_year_id', 'schoolClass:id,name', 'section:id,name', 'subject:id,name,code']);

        $enrollments = StudentEnrollment::query()
            ->where('academic_year_id', $schedule->examination->academic_year_id)
            ->where('school_class_id', $schedule->school_class_id)
            ->where('section_id', $schedule->section_id)
            ->where('status', 'enrolled')
            ->with('student:id,name,admission_no')
            ->orderBy('roll_number')
            ->get();

        $existingMarks = $schedule->marks()->get()->keyBy('student_id');

        return Inertia::render('Teacher/Exams/Marks', [
            'schedule' => $schedule,
            'enrollments' => $enrollments,
            'existingMarks' => $existingMarks,
        ]);
    }

    public function saveMarks(SaveExamMarksRequest $request, ExamSchedule $schedule): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        abort_unless((int) $schedule->teacher_id === (int) $teacher->id, 403);

        $schedule->loadMissing('examination:id,academic_year_id,results_published');
        abort_if(
            $schedule->marks_status === 'approved' || $schedule->examination?->results_published,
            403,
            'Approved or published marks cannot be modified.'
        );

        $data = $request->validated();
        $fullMarks = (float) $schedule->full_marks;

        $enrolledStudentIds = StudentEnrollment::query()
            ->where('academic_year_id', $schedule->examination->academic_year_id)
            ->where('school_class_id', $schedule->school_class_id)
            ->where('section_id', $schedule->section_id)
            ->where('status', 'enrolled')
            ->pluck('student_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        foreach ($data['marks'] as $entry) {
            abort_unless(
                in_array((int) $entry['student_id'], $enrolledStudentIds, true),
                403,
                'One or more students are not enrolled in this exam schedule.'
            );

            if ((float) $entry['marks_obtained'] > $fullMarks) {
                throw ValidationException::withMessages([
                    'marks' => "Marks cannot exceed full marks ({$fullMarks}).",
                ]);
            }
        }

        DB::transaction(function () use ($data, $schedule, $teacher, $fullMarks): void {
            foreach ($data['marks'] as $entry) {
                $isAbsent = ! empty($entry['is_absent']);
                $obtained = $isAbsent ? 0 : (float) $entry['marks_obtained'];
                $percentage = $fullMarks > 0 ? round(($obtained / $fullMarks) * 100, 2) : 0;
                $grade = $isAbsent ? 'AB' : GradeScale::resolveGrade($percentage);

                ExamMark::updateOrCreate(
                    [
                        'exam_schedule_id' => $schedule->id,
                        'student_id' => $entry['student_id'],
                    ],
                    [
                        'marks_obtained' => $obtained,
                        'is_absent' => $isAbsent,
                        'grade' => $grade,
                        'remarks' => $entry['remarks'] ?? null,
                        'entered_by_teacher_id' => $teacher->id,
                    ],
                );
            }

            if (! empty($data['submit_for_approval'])) {
                $schedule->update(['marks_status' => 'submitted']);
            }
        });

        return back()->with('status', ! empty($data['submit_for_approval']) ? 'Marks submitted for Admin approval.' : 'Marks saved as draft.');
    }
}

