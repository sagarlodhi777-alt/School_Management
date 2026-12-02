<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Period;
use App\Models\Timetable;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(): Response
    {
        $student = Auth::guard('student')->user();
        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name'])
            ->latest()
            ->first();

        $entries = collect();
        if ($enrollment) {
            $entries = Timetable::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'active')
                ->with(['period:id,name,start_time,end_time,is_break,sort_order', 'subject:id,name,code', 'teacher:id,name'])
                ->get();
        }

        return Inertia::render('Student/Timetable', [
            'entries' => $entries,
            'periods' => Period::query()->where('status', 'active')->orderBy('sort_order')->orderBy('start_time')->get(),
            'days' => Timetable::DAYS,
            'enrollment' => $enrollment,
        ]);
    }
}

