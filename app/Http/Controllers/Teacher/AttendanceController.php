<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\MarkStudentAttendanceRequest;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $teacher = Auth::guard('teacher')->user();
        $assignedGroups = $this->getAssignedGroups($teacher);

        $selectedKey = $request->string('group')->trim()->value();
        $activeGroup = $assignedGroups->firstWhere('key', $selectedKey) ?? $assignedGroups->first();
        $date = $request->string('attendance_date')->trim()->value() ?: now()->toDateString();

        $enrollments = collect();
        $existing = collect();

        if ($activeGroup) {
            $enrollments = StudentEnrollment::query()
                ->where('academic_year_id', $activeGroup['academic_year_id'])
                ->where('school_class_id', $activeGroup['school_class_id'])
                ->where('section_id', $activeGroup['section_id'])
                ->where('status', 'enrolled')
                ->with('student:id,name,admission_no')
                ->orderBy('roll_number')
                ->get();

            $existing = StudentAttendance::query()
                ->where('academic_year_id', $activeGroup['academic_year_id'])
                ->where('school_class_id', $activeGroup['school_class_id'])
                ->where('section_id', $activeGroup['section_id'])
                ->whereDate('attendance_date', $date)
                ->get()
                ->keyBy('student_id');
        }

        return Inertia::render('Teacher/Attendance', [
            'assignedGroups' => $assignedGroups,
            'activeGroup' => $activeGroup,
            'enrollments' => $enrollments,
            'existing' => $existing,
            'attendanceDate' => $date,
        ]);
    }

    public function store(MarkStudentAttendanceRequest $request): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        $data = $request->validated();

        $allowed = $this->getAssignedGroups($teacher)->contains(fn ($g) => (int) $g['academic_year_id'] === (int) $data['academic_year_id']
            && (int) $g['school_class_id'] === (int) $data['school_class_id']
            && (int) $g['section_id'] === (int) $data['section_id']);

        abort_unless($allowed, 403, 'You are not assigned to mark attendance for this class/section.');

        $enrolledStudentIds = StudentEnrollment::query()
            ->where('academic_year_id', $data['academic_year_id'])
            ->where('school_class_id', $data['school_class_id'])
            ->where('section_id', $data['section_id'])
            ->where('status', 'enrolled')
            ->pluck('student_id')
            ->map(fn ($id) => (int) $id)
            ->all();

        foreach ($data['records'] as $record) {
            abort_unless(
                in_array((int) $record['student_id'], $enrolledStudentIds, true),
                403,
                'One or more students are not enrolled in this class/section.'
            );
        }

        DB::transaction(function () use ($data, $teacher): void {
            foreach ($data['records'] as $record) {
                StudentAttendance::updateOrCreate(
                    [
                        'student_id' => $record['student_id'],
                        'attendance_date' => $data['attendance_date'],
                    ],
                    [
                        'academic_year_id' => $data['academic_year_id'],
                        'school_class_id' => $data['school_class_id'],
                        'section_id' => $data['section_id'],
                        'status' => $record['status'],
                        'remarks' => $record['remarks'] ?? null,
                        'marked_by_type' => 'teacher',
                        'marked_by_id' => $teacher->id,
                    ],
                );
            }
        });

        return back()->with('status', 'Attendance saved successfully.');
    }

    private function getAssignedGroups($teacher)
    {
        $subjects = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name'])
            ->get()
            ->toBase();

        $classTeachers = $teacher->classTeacherAssignments()
            ->where('status', 'active')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name'])
            ->get()
            ->toBase();

        return $subjects->merge($classTeachers)
            ->map(fn ($item) => [
                'key' => "{$item->academic_year_id}-{$item->school_class_id}-{$item->section_id}",
                'academic_year_id' => $item->academic_year_id,
                'school_class_id' => $item->school_class_id,
                'section_id' => $item->section_id,
                'label' => "{$item->schoolClass?->name} - Section {$item->section?->name} ({$item->academicYear?->name})",
            ])
            ->unique('key')
            ->values();
    }
}

