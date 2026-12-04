<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TimetableRequest;
use App\Models\AcademicYear;
use App\Models\ClassSubject;
use App\Models\Period;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\Timetable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TimetableController extends Controller
{
    public function index(Request $request): Response
    {
        $academicYears = AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']);
        $classes = SchoolClass::query()
            ->where('status', 'active')
            ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
            ->orderBy('numeric_level')
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        $yearId = $request->integer('academic_year_id') ?: ($academicYears->firstWhere('is_current', true)?->id ?? $academicYears->first()?->id ?? 0);
        $classId = $request->integer('school_class_id') ?: ($classes->first()?->id ?? 0);
        $selectedClass = $classes->firstWhere('id', $classId);
        $sectionId = $request->integer('section_id') ?: ($selectedClass?->sections->first()?->id ?? 0);

        $entries = collect();
        if ($yearId && $classId && $sectionId) {
            $entries = Timetable::query()
                ->where('academic_year_id', $yearId)
                ->where('school_class_id', $classId)
                ->where('section_id', $sectionId)
                ->with(['period:id,name,start_time,end_time,is_break,sort_order', 'subject:id,name,code', 'teacher:id,name'])
                ->get();
        }

        $classPeriods = collect();
        if ($classId) {
            $classPeriods = Period::query()
                ->where('status', 'active')
                ->where('school_class_id', $classId)
                ->orderBy('sort_order')
                ->orderBy('start_time')
                ->get();
        }

        $hasClassSpecificPeriods = $classPeriods->isNotEmpty();
        $periods = $hasClassSpecificPeriods
            ? $classPeriods
            : Period::query()
                ->where('status', 'active')
                ->whereNull('school_class_id')
                ->orderBy('sort_order')
                ->orderBy('start_time')
                ->get();

        $mappedSubjectIds = collect();
        if ($classId) {
            $mappedSubjectIds = ClassSubject::query()
                ->where('school_class_id', $classId)
                ->when($yearId, fn ($q) => $q->where('academic_year_id', $yearId))
                ->where('status', 'active')
                ->pluck('subject_id')
                ->unique();
        }

        $hasClassMappedSubjects = $mappedSubjectIds->isNotEmpty();
        $subjects = Subject::query()
            ->where('status', 'active')
            ->when($hasClassMappedSubjects, fn ($q) => $q->whereIn('id', $mappedSubjectIds))
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('Admin/Timetable/Index', [
            'entries' => $entries,
            'periods' => $periods,
            'hasClassSpecificPeriods' => $hasClassSpecificPeriods,
            'hasClassMappedSubjects' => $hasClassMappedSubjects,
            'academicYears' => $academicYears,
            'classes' => $classes,
            'subjects' => $subjects,
            'teachers' => Teacher::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'employee_id']),
            'days' => Timetable::DAYS,
            'filters' => [
                'academic_year_id' => $yearId,
                'school_class_id' => $classId,
                'section_id' => $sectionId,
            ],
        ]);
    }

    public function store(TimetableRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $period = Period::findOrFail($data['period_id']);

        if ($period->is_break) {
            $data['subject_id'] = null;
            $data['teacher_id'] = null;
        }

        $existingSlot = Timetable::query()
            ->where('academic_year_id', $data['academic_year_id'])
            ->where('school_class_id', $data['school_class_id'])
            ->where('section_id', $data['section_id'])
            ->where('day_of_week', $data['day_of_week'])
            ->where('period_id', $data['period_id'])
            ->first();

        if (! empty($data['teacher_id'])) {
            $teacherConflict = Timetable::query()
                ->where('academic_year_id', $data['academic_year_id'])
                ->where('teacher_id', $data['teacher_id'])
                ->where('day_of_week', $data['day_of_week'])
                ->where('period_id', $data['period_id'])
                ->when($existingSlot, fn ($q) => $q->whereKeyNot($existingSlot->id))
                ->with(['schoolClass:id,name', 'section:id,name'])
                ->first();

            if ($teacherConflict) {
                throw ValidationException::withMessages([
                    'teacher_id' => "Teacher is already assigned to {$teacherConflict->schoolClass?->name} ({$teacherConflict->section?->name}) during this period.",
                ]);
            }
        }

        Timetable::updateOrCreate(
            [
                'academic_year_id' => $data['academic_year_id'],
                'school_class_id' => $data['school_class_id'],
                'section_id' => $data['section_id'],
                'day_of_week' => $data['day_of_week'],
                'period_id' => $data['period_id'],
            ],
            [
                'subject_id' => $data['subject_id'] ?? null,
                'teacher_id' => $data['teacher_id'] ?? null,
                'room_number' => $data['room_number'] ?? null,
                'status' => $data['status'],
            ],
        );

        return back()->with('status', 'Timetable slot saved successfully.');
    }

    public function destroy(Timetable $timetable): RedirectResponse
    {
        $timetable->delete();

        return back()->with('status', 'Timetable slot removed.');
    }

    public function teacherTimetable(Request $request): Response
    {
        $academicYears = AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']);
        $teachers = Teacher::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'employee_id']);

        $yearId = $request->integer('academic_year_id') ?: ($academicYears->firstWhere('is_current', true)?->id ?? $academicYears->first()?->id ?? 0);
        $teacherId = $request->integer('teacher_id') ?: ($teachers->first()?->id ?? 0);

        $entries = collect();
        if ($yearId && $teacherId) {
            $entries = Timetable::query()
                ->where('academic_year_id', $yearId)
                ->where('teacher_id', $teacherId)
                ->with(['period:id,name,start_time,end_time,is_break,sort_order', 'schoolClass:id,name', 'section:id,name', 'subject:id,name,code'])
                ->get();
        }

        return Inertia::render('Admin/Timetable/TeacherTimetable', [
            'entries' => $entries,
            'periods' => Period::query()->where('status', 'active')->orderBy('sort_order')->orderBy('start_time')->get(),
            'academicYears' => $academicYears,
            'teachers' => $teachers,
            'days' => Timetable::DAYS,
            'filters' => [
                'academic_year_id' => $yearId,
                'teacher_id' => $teacherId,
            ],
        ]);
    }
}

