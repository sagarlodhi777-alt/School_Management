<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeePayment extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'receipt_number',
        'student_fee_id',
        'student_id',
        'amount',
        'payment_date',
        'payment_method',
        'reference_no',
        'remarks',
        'collected_by_accountant_id',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_date' => 'date:Y-m-d',
        ];
    }

    public function studentFee(): BelongsTo
    {
        return $this->belongsTo(StudentFee::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function collectedByAccountant(): BelongsTo
    {
        return $this->belongsTo(Accountant::class, 'collected_by_accountant_id');
    }
}

