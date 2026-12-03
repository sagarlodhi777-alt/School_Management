<?php

namespace App\Services;

use App\Models\PayrollRecord;
use App\Models\Staff;
use App\Models\StaffActivityLog;
use App\Models\StaffAttendance;
use App\Models\StaffDepartment;
use App\Models\StaffLeaveApplication;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StaffService
{
    public function generateEmployeeId(): string
    {
        $year = now()->format('Y');
        $prefix = "EMP-{$year}-";
        $count = Staff::withTrashed()->where('employee_id', 'like', "{$prefix}%")->count() + 1;

        do {
            $candidate = $prefix . str_pad((string) $count, 4, '0', STR_PAD_LEFT);
            $exists = Staff::withTrashed()->where('employee_id', $candidate)->exists();
            $count++;
        } while ($exists);

        return $candidate;
    }

    public function logActivity(
        Staff $staff,
        string $action,
        string $description,
        ?string $actorType = null,
        ?int $actorId = null
    ): void {
        StaffActivityLog::create([
            'staff_id' => $staff->id,
            'action' => $action,
            'description' => $description,
            'actor_type' => $actorType,
            'actor_id' => $actorId,
            'created_at' => now(),
        ]);
    }

    public function getDashboardData(): array
    {
        $today = now()->toDateString();
        $month = (int) now()->month;
        $year = (int) now()->year;

        $todayAttendance = StaffAttendance::query()
            ->whereDate('attendance_date', $today)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $monthlyPayroll = (float) PayrollRecord::query()
            ->where('payroll_month', $month)
            ->where('payroll_year', $year)
            ->where('status', '!=', 'cancelled')
            ->sum('net_salary');

        $pendingSalary = (float) PayrollRecord::query()
            ->whereIn('status', ['draft', 'pending_approval', 'approved'])
            ->sum('net_salary');

        $departmentBreakdown = StaffDepartment::query()
            ->withCount(['staffMembers' => fn ($q) => $q->where('status', 'active')])
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        $upcomingAnniversaries = Staff::query()
            ->where('status', 'active')
            ->whereNotNull('joining_date')
            ->get(['id', 'full_name', 'employee_id', 'joining_date', 'date_of_birth'])
            ->filter(function (Staff $s) {
                $joinMmDd = $s->joining_date?->format('m-d');
                $dobMmDd = $s->date_of_birth?->format('m-d');
                $todayMmDd = now()->format('m-d');
                $next30MmDd = now()->addDays(30)->format('m-d');

                return ($joinMmDd && $joinMmDd >= $todayMmDd && $joinMmDd <= $next30MmDd)
                    || ($dobMmDd && $dobMmDd >= $todayMmDd && $dobMmDd <= $next30MmDd);
            })
            ->take(5)
            ->values();

        return [
            'stats' => [
                'totalStaff' => Staff::count(),
                'activeStaff' => Staff::where('status', 'active')->count(),
                'inactiveStaff' => Staff::where('status', '!=', 'active')->count(),
                'teachingStaff' => Staff::where('staff_category', 'teaching')->where('status', 'active')->count(),
                'nonTeachingStaff' => Staff::where('staff_category', 'non_teaching')->where('status', 'active')->count(),
                'departments' => StaffDepartment::where('status', 'active')->count(),
                'presentToday' => (int) ($todayAttendance['present'] ?? 0) + (int) ($todayAttendance['late'] ?? 0),
                'absentToday' => (int) ($todayAttendance['absent'] ?? 0),
                'onLeaveToday' => (int) ($todayAttendance['leave'] ?? 0),
                'monthlyPayroll' => round($monthlyPayroll, 2),
                'pendingSalary' => round($pendingSalary, 2),
            ],
            'departmentBreakdown' => $departmentBreakdown,
            'upcomingAnniversaries' => $upcomingAnniversaries,
            'recentActivities' => StaffActivityLog::query()
                ->with('staff:id,full_name,employee_id')
                ->latest('created_at')
                ->take(8)
                ->get(),
        ];
    }

    /**
     * Apply for staff leave with overlapping date validation.
     *
     * @throws ValidationException
     */
    public function applyLeave(Staff $staff, array $data): StaffLeaveApplication
    {
        $overlap = StaffLeaveApplication::query()
            ->where('staff_id', $staff->id)
            ->whereIn('status', ['pending', 'approved'])
            ->where(function ($q) use ($data) {
                $q->whereBetween('start_date', [$data['start_date'], $data['end_date']])
                    ->orWhereBetween('end_date', [$data['start_date'], $data['end_date']])
                    ->orWhere(function ($iq) use ($data) {
                        $iq->where('start_date', '<=', $data['start_date'])
                            ->where('end_date', '>=', $data['end_date']);
                    });
            })
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'start_date' => 'An overlapping pending or approved leave application already exists for these dates.',
            ]);
        }

        $totalDays = count(CarbonPeriod::create($data['start_date'], $data['end_date'])->toArray());

        $application = StaffLeaveApplication::create([
            'staff_id' => $staff->id,
            'leave_type_id' => $data['leave_type_id'],
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'total_days' => max(1, $totalDays),
            'reason' => $data['reason'],
            'attachment_path' => $data['attachment_path'] ?? null,
            'attachment_name' => $data['attachment_name'] ?? null,
            'status' => 'pending',
        ]);

        $this->logActivity($staff, 'leave_applied', "Applied for {$totalDays} day(s) leave ({$data['start_date']} to {$data['end_date']}).");

        return $application;
    }

    /**
     * Approve leave and reflect approved leave in StaffAttendance.
     */
    public function approveLeave(StaffLeaveApplication $application, int $adminId, ?string $remarks = null): void
    {
        DB::transaction(function () use ($application, $adminId, $remarks) {
            $application->update([
                'status' => 'approved',
                'reviewed_by_admin_id' => $adminId,
                'reviewer_remarks' => $remarks,
                'reviewed_at' => now(),
            ]);

            foreach (CarbonPeriod::create($application->start_date, $application->end_date) as $date) {
                StaffAttendance::updateOrCreate(
                    [
                        'staff_id' => $application->staff_id,
                        'attendance_date' => $date->toDateString(),
                    ],
                    [
                        'status' => 'leave',
                        'remarks' => 'Approved Leave: ' . ($application->leaveType?->name ?? 'Leave'),
                        'marked_by_admin_id' => $adminId,
                    ]
                );
            }

            $this->logActivity(
                $application->staff,
                'leave_approved',
                "Leave ({$application->start_date->format('Y-m-d')} to {$application->end_date->format('Y-m-d')}) approved.",
                'admin',
                $adminId
            );

            try {
                $recipientType = $application->staff?->teacher_id ? 'teacher' : ($application->staff?->accountant_id ? 'accountant' : null);
                $recipientId = $application->staff?->teacher_id ?? $application->staff?->accountant_id;
                if ($recipientType && $recipientId) {
                    app(\App\Services\NotificationCenterService::class)->dispatchToRecipient($recipientType, (int) $recipientId, [
                        'title' => 'Leave Application Approved',
                        'message' => "Your leave from {$application->start_date->format('Y-m-d')} to {$application->end_date->format('Y-m-d')} has been approved.",
                        'category' => 'leave',
                        'priority' => 'normal',
                        'channels' => ['in_app'],
                        'action_url' => '/notifications/inbox',
                        'sender_type' => 'admin',
                        'sender_id' => $adminId,
                    ]);
                }
            } catch (\Throwable) {
            }
        });
    }

    /**
     * Reject leave without modifying attendance.
     */
    public function rejectLeave(StaffLeaveApplication $application, int $adminId, ?string $remarks = null): void
    {
        $application->update([
            'status' => 'rejected',
            'reviewed_by_admin_id' => $adminId,
            'reviewer_remarks' => $remarks,
            'reviewed_at' => now(),
        ]);

        $this->logActivity(
            $application->staff,
            'leave_rejected',
            "Leave ({$application->start_date->format('Y-m-d')} to {$application->end_date->format('Y-m-d')}) rejected.",
            'admin',
            $adminId
        );
    }
}
