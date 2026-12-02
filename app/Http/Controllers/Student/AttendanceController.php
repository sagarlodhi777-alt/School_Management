<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\StudentAttendance;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $student = Auth::guard('student')->user();
        $month = $request->string('month')->trim()->value();

        $allRecords = StudentAttendance::query()
            ->where('student_id', $student->id)
            ->orderByDesc('attendance_date')
            ->get();

        $filteredRecords = $month !== ''
            ? $allRecords->filter(fn ($r) => str_starts_with($r->attendance_date->format('Y-m-d'), $month))->values()
            : $allRecords;

        $total = $allRecords->count();
        $present = $allRecords->where('status', 'present')->count();
        $late = $allRecords->where('status', 'late')->count();
        $absent = $allRecords->where('status', 'absent')->count();
        $leave = $allRecords->where('status', 'leave')->count();
        $percentage = $total > 0 ? round((($present + $late) / $total) * 100, 1) : 0;

        return Inertia::render('Student/Attendance', [
            'records' => $filteredRecords,
            'summary' => [
                'total' => $total,
                'present' => $present,
                'late' => $late,
                'absent' => $absent,
                'leave' => $leave,
                'percentage' => $percentage,
            ],
            'filters' => [
                'month' => $month,
            ],
        ]);
    }
}

