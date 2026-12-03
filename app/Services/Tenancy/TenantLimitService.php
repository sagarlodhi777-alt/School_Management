<?php

namespace App\Services\Tenancy;

use App\Models\GeneratedReport;
use App\Models\Staff;
use App\Models\Student;
use App\Models\Tenant;
use Illuminate\Validation\ValidationException;

class TenantLimitService
{
    public function getUsageSummary(Tenant $tenant): array
    {
        $subscription = $tenant->activeSubscription()->with('plan')->first();
        $plan = $subscription?->plan;

        $studentsUsed = Student::withoutGlobalScope('tenant')->where('tenant_id', $tenant->id)->count();
        $staffUsed = Staff::withoutGlobalScope('tenant')->where('tenant_id', $tenant->id)->count();
        $reportBytes = (int) GeneratedReport::withoutGlobalScope('tenant')->where('tenant_id', $tenant->id)->sum('file_size');

        return [
            'plan_name' => $plan?->name ?? 'Unassigned',
            'students_used' => $studentsUsed,
            'student_limit' => $plan?->student_limit ?? 0,
            'staff_used' => $staffUsed,
            'staff_limit' => $plan?->staff_limit ?? 0,
            'storage_used_mb' => round($reportBytes / 1048576, 2),
            'storage_limit_mb' => $plan?->storage_limit_mb ?? 0,
        ];
    }

    /**
     * @throws ValidationException
     */
    public function assertCanAddStudent(Tenant $tenant): void
    {
        $usage = $this->getUsageSummary($tenant);
        if ($usage['student_limit'] > 0 && $usage['students_used'] >= $usage['student_limit']) {
            throw ValidationException::withMessages([
                'limit' => "Student limit ({$usage['student_limit']}) reached for your {$usage['plan_name']} plan. Please upgrade your subscription.",
            ]);
        }
    }

    /**
     * @throws ValidationException
     */
    public function assertCanAddStaff(Tenant $tenant): void
    {
        $usage = $this->getUsageSummary($tenant);
        if ($usage['staff_limit'] > 0 && $usage['staff_used'] >= $usage['staff_limit']) {
            throw ValidationException::withMessages([
                'limit' => "Staff limit ({$usage['staff_limit']}) reached for your {$usage['plan_name']} plan. Please upgrade your subscription.",
            ]);
        }
    }
}
