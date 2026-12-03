<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class PayrollRecord extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'staff_id',
        'payroll_month',
        'payroll_year',
        'basic_salary',
        'total_earnings',
        'total_deductions',
        'unpaid_leave_days',
        'unpaid_leave_deduction',
        'gross_salary',
        'net_salary',
        'status',
        'requires_manual_verification',
        'generated_by_admin_id',
        'approved_by_admin_id',
        'approved_at',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'basic_salary' => 'decimal:2',
            'total_earnings' => 'decimal:2',
            'total_deductions' => 'decimal:2',
            'unpaid_leave_deduction' => 'decimal:2',
            'gross_salary' => 'decimal:2',
            'net_salary' => 'decimal:2',
            'requires_manual_verification' => 'boolean',
            'approved_at' => 'datetime',
        ];
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PayrollRecordItem::class, 'payroll_record_id');
    }

    public function payment(): HasOne
    {
        return $this->hasOne(SalaryPayment::class, 'payroll_record_id');
    }

    public function generatedByAdmin(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'generated_by_admin_id');
    }

    public function approvedByAdmin(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'approved_by_admin_id');
    }
}
