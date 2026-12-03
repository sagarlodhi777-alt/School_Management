<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LibraryFinePayment extends Model
{
    protected $fillable = [
        'fine_id',
        'amount',
        'payment_date',
        'payment_method',
        'transaction_reference',
        'recorded_by_admin_id',
        'recorded_by_accountant_id',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_date' => 'date:Y-m-d',
        ];
    }

    public function fine(): BelongsTo
    {
        return $this->belongsTo(LibraryFine::class, 'fine_id');
    }
}
