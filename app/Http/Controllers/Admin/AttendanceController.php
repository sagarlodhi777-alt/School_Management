<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attendance\MarkStudentAttendanceRequest;
use App\Http\Requests\Attendance\MarkTeacherAttendanceRequest;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use App\Models\Teacher;
use App\Models\TeacherAttendance;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function students(Request $request): Response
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
        $date = $request->string('attendance_date')->trim()->value() ?: now()->toDateString();

        $enrollments = collect();
        $existing = collect();

        if ($yearId && $classId && $sectionId) {
            $enrollments = StudentEnrollment::query()
                ->where('academic_year_id', $yearId)
                ->where('school_class_id', $classId)
                ->where('section_id', $sectionId)
                ->where('status', 'enrolled')
                ->with('student:id,name,admission_no')
                ->orderBy('roll_number')
                ->get();

            $existing = StudentAttendance::query()
                ->where('academic_year_id', $yearId)
                ->where('school_class_id', $classId)
                ->where('section_id', $sectionId)
                ->whereDate('attendance_date', $date)
                ->get()
                ->keyBy('student_id');
        }

        return Inertia::render('Admin/Attendance/Students', [
            'enrollments' => $enrollments,
            'existing' => $existing,
            'academicYears' => $academicYears,
            'classes' => $classes,
            'filters' => [
                'academic_year_id' => $yearId,
                'school_class_id' => $classId,
                'section_id' => $sectionId,
                'attendance_date' => $date,
            ],
        ]);
    }

    public function storeStudents(MarkStudentAttendanceRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $adminId = Auth::guard('admin')->id();

        DB::transaction(function () use ($data, $adminId): void {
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
                        'marked_by_type' => 'admin',
                        'marked_by_id' => $adminId,
                    ],
                );
            }
        });

        return back()->with('status', 'Student attendance saved successfully.');
    }

    public function teachers(Request $request): Response
    {
        $date = $request->string('attendance_date')->trim()->value() ?: now()->toDateString();

        $teachers = Teacher::query()
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'employee_id', 'department']);

        $existing = TeacherAttendance::query()
            ->whereDate('attendance_date', $date)
            ->get()
            ->keyBy('teacher_id');

        return Inertia::render('Admin/Attendance/Teachers', [
            'teachers' => $teachers,
            'existing' => $existing,
            'attendanceDate' => $date,
        ]);
    }

    public function storeTeachers(MarkTeacherAttendanceRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $adminId = Auth::guard('admin')->id();

        DB::transaction(function () use ($data, $adminId): void {
            foreach ($data['records'] as $record) {
                TeacherAttendance::updateOrCreate(
                    [
                        'teacher_id' => $record['teacher_id'],
                        'attendance_date' => $data['attendance_date'],
                    ],
                    [
                        'status' => $record['status'],
                        'remarks' => $record['remarks'] ?? null,
                        'marked_by_admin_id' => $adminId,
                    ],
                );
            }
        });

        return back()->with('status', 'Teacher attendance saved successfully.');
    }

    public function reports(Request $request): Response
    {
        $month = $request->string('month')->trim()->value() ?: now()->format('Y-m');
        $date = $request->string('attendance_date')->trim()->value() ?: now()->toDateString();

        $dailyStudentStats = StudentAttendance::query()
            ->whereDate('attendance_date', $date)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $dailyTeacherStats = TeacherAttendance::query()
            ->whereDate('attendance_date', $date)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $monthStart = "{$month}-01";
        $monthEnd = date('Y-m-t', strtotime($monthStart));

        $monthlyStudentSummary = StudentAttendance::query()
            ->whereBetween('attendance_date', [$monthStart, $monthEnd])
            ->with(['student:id,name,admission_no', 'schoolClass:id,name', 'section:id,name'])
            ->get()
            ->groupBy('student_id')
            ->map(function ($rows) {
                $total = $rows->count();
                $present = $rows->whereIn('status', ['present', 'late'])->count();
                $first = $rows->first();

                return [
                    'student_id' => $first->student_id,
                    'student_name' => $first->student?->name,
                    'admission_no' => $first->student?->admission_no,
                    'class_section' => "{$first->schoolClass?->name} - {$first->section?->name}",
                    'total_days' => $total,
                    'present_days' => $rows->where('status', 'present')->count(),
                    'absent_days' => $rows->where('status', 'absent')->count(),
                    'late_days' => $rows->where('status', 'late')->count(),
                    'leave_days' => $rows->where('status', 'leave')->count(),
                    'percentage' => $total > 0 ? round(($present / $total) * 100, 1) : 0,
                ];
            })
            ->values();

        return Inertia::render('Admin/Attendance/Reports', [
            'dailyStudentStats' => $dailyStudentStats,
            'dailyTeacherStats' => $dailyTeacherStats,
            'monthlyStudentSummary' => $monthlyStudentSummary,
            'filters' => [
                'month' => $month,
                'attendance_date' => $date,
            ],
        ]);
    }
}

