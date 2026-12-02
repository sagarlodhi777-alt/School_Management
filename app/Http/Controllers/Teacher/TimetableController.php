<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\Period;
use App\Models\Timetable;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(): Response
    {
        $teacher = Auth::guard('teacher')->user();
        $currentYear = AcademicYear::query()->where('is_current', true)->first()
            ?? AcademicYear::query()->orderByDesc('start_date')->first();

        $entries = collect();
        if ($currentYear) {
            $entries = Timetable::query()
                ->where('academic_year_id', $currentYear->id)
                ->where('teacher_id', $teacher->id)
                ->where('status', 'active')
                ->with(['period:id,name,start_time,end_time,is_break,sort_order', 'schoolClass:id,name', 'section:id,name', 'subject:id,name,code'])
                ->get();
        }

        return Inertia::render('Teacher/Timetable', [
            'entries' => $entries,
            'periods' => Period::query()->where('status', 'active')->orderBy('sort_order')->orderBy('start_time')->get(),
            'days' => Timetable::DAYS,
            'academicYear' => $currentYear,
        ]);
    }
}

