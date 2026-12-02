<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Examination;
use App\Models\ExamSchedule;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function index(): Response
    {
        $student = Auth::guard('student')->user();
        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->latest()
            ->first();

        $schedules = collect();
        $publishedResults = collect();

        if ($enrollment) {
            $schedules = ExamSchedule::query()
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->whereHas('examination', fn ($q) => $q->where('academic_year_id', $enrollment->academic_year_id))
                ->with(['examination:id,name,results_published', 'subject:id,name,code'])
                ->orderBy('exam_date')
                ->get();

            $publishedResults = Examination::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('results_published', true)
                ->with([
                    'category:id,name',
                    'schedules' => fn ($q) => $q
                        ->where('school_class_id', $enrollment->school_class_id)
                        ->where('section_id', $enrollment->section_id)
                        ->with([
                            'subject:id,name,code',
                            'marks' => fn ($mq) => $mq->where('student_id', $student->id),
                        ]),
                ])
                ->latest('start_date')
                ->get();
        }

        return Inertia::render('Student/Exams', [
            'schedules' => $schedules,
            'publishedResults' => $publishedResults,
            'enrolled' => (bool) $enrollment,
        ]);
    }
}

