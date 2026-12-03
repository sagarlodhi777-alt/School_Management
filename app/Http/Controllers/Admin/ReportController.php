<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Examination;
use App\Models\Expense;
use App\Models\FeePayment;
use App\Models\Homework;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\Teacher;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function index(): Response
    {
        $enrolledByClass = \App\Models\StudentEnrollment::query()
            ->where('status', 'enrolled')
            ->selectRaw('school_class_id, COUNT(*) as total')
            ->groupBy('school_class_id')
            ->pluck('total', 'school_class_id');

        $classWiseStudents = SchoolClass::query()
            ->where('status', 'active')
            ->withCount(['sections'])
            ->orderBy('numeric_level')
            ->get()
            ->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'code' => $c->code,
                'sections_count' => $c->sections_count,
                'enrolled_students' => $c->sections_count > 0 ? (int) ($enrolledByClass[$c->id] ?? 0) : 0,
            ]);

        $totalBilled = (float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net');
        $totalCollected = (float) FeePayment::sum('amount');
        $totalExpenses = (float) Expense::sum('amount');

        $attendanceTotal = StudentAttendance::count();
        $attendancePresent = StudentAttendance::whereIn('status', ['present', 'late'])->count();

        return Inertia::render('Admin/Reports/Index', [
            'analytics' => [
                'students' => [
                    'total' => Student::count(),
                    'active' => Student::where('status', 'active')->count(),
                    'transferred' => Student::where('status', 'transferred')->count(),
                ],
                'teachers' => [
                    'total' => Teacher::count(),
                    'active' => Teacher::where('status', 'active')->count(),
                ],
                'academics' => [
                    'classes' => SchoolClass::where('status', 'active')->count(),
                    'subjects' => Subject::where('status', 'active')->count(),
                    'homeworks' => Homework::count(),
                    'examinations' => Examination::count(),
                ],
                'attendance' => [
                    'total_records' => $attendanceTotal,
                    'present_rate' => $attendanceTotal > 0 ? round(($attendancePresent / $attendanceTotal) * 100, 1) : 0,
                ],
                'finance' => [
                    'total_billed' => $totalBilled,
                    'total_collected' => $totalCollected,
                    'total_pending' => max(0, round($totalBilled - $totalCollected, 2)),
                    'total_expenses' => $totalExpenses,
                ],
            ],
            'classWiseStudents' => $classWiseStudents,
        ]);
    }
}

