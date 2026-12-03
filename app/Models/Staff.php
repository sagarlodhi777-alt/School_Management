<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Staff extends Model
{
        use BelongsToTenant;

use HasFactory, SoftDeletes;

    protected $table = 'staff';

    protected $fillable = [
        'employee_id',
        'teacher_id',
        'accountant_id',
        'department_id',
        'designation_id',
        'staff_category',
        'employment_type',
        'status',
        'full_name',
        'photo_path',
        'gender',
        'date_of_birth',
        'email',
        'mobile_number',
        'emergency_contact',
        'address',
        'city',
        'state',
        'pin_code',
        'joining_date',
        'qualification',
        'experience_years',
        'previous_organization',
        'basic_salary',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date:Y-m-d',
            'joining_date' => 'date:Y-m-d',
            'basic_salary' => 'decimal:2',
        ];
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function accountant(): BelongsTo
    {
        return $this->belongsTo(Accountant::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(StaffDepartment::class, 'department_id');
    }

    public function designation(): BelongsTo
    {
        return $this->belongsTo(StaffDesignation::class, 'designation_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(StaffAttendance::class, 'staff_id');
    }

    public function leaveApplications(): HasMany
    {
        return $this->hasMany(StaffLeaveApplication::class, 'staff_id');
    }

    public function salaryStructure(): HasOne
    {
        return $this->hasOne(StaffSalaryStructure::class, 'staff_id');
    }

    public function payrollRecords(): HasMany
    {
        return $this->hasMany(PayrollRecord::class, 'staff_id');
    }

    public function salaryPayments(): HasMany
    {
        return $this->hasMany(SalaryPayment::class, 'staff_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(StaffDocument::class, 'staff_id');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(StaffActivityLog::class, 'staff_id')->latest('created_at');
    }
}
