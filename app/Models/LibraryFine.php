<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryFine extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'issue_id',
        'membership_id',
        'fine_type',
        'fine_amount',
        'paid_amount',
        'waived_amount',
        'fine_date',
        'status',
        'notes',
    ];

    protected $appends = ['outstanding_amount'];

    protected function casts(): array
    {
        return [
            'fine_amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'waived_amount' => 'decimal:2',
            'fine_date' => 'date:Y-m-d',
        ];
    }

    public function getOutstandingAmountAttribute(): float
    {
        return max(0, round((float) $this->fine_amount - (float) $this->paid_amount - (float) $this->waived_amount, 2));
    }

    public function issue(): BelongsTo
    {
        return $this->belongsTo(LibraryIssue::class, 'issue_id');
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(LibraryMembership::class, 'membership_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(LibraryFinePayment::class, 'fine_id');
    }
}
