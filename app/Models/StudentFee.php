<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentFee extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'fee_structure_id',
        'fee_category_id',
        'transport_allocation_id',
        'title',
        'billing_period',
        'total_amount',
        'discount_amount',
        'paid_amount',
        'due_date',
        'status',
        'remarks',
    ];

    protected $appends = ['net_amount', 'balance_amount'];

    protected function casts(): array
    {
        return [
            'total_amount' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'due_date' => 'date:Y-m-d',
        ];
    }

    public function getNetAmountAttribute(): float
    {
        return max(0, round((float) $this->total_amount - (float) $this->discount_amount, 2));
    }

    public function getBalanceAmountAttribute(): float
    {
        return max(0, round($this->net_amount - (float) $this->paid_amount, 2));
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function feeStructure(): BelongsTo
    {
        return $this->belongsTo(FeeStructure::class);
    }

    public function feeCategory(): BelongsTo
    {
        return $this->belongsTo(FeeCategory::class);
    }

    public function transportAllocation(): BelongsTo
    {
        return $this->belongsTo(StudentTransportAllocation::class, 'transport_allocation_id');
    }

    public function discounts(): HasMany
    {
        return $this->hasMany(FeeDiscount::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(FeePayment::class);
    }
}

