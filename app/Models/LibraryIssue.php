<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryIssue extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'issue_number',
        'copy_id',
        'book_id',
        'membership_id',
        'issue_date',
        'due_date',
        'return_date',
        'daily_fine_rate',
        'grace_days',
        'max_fine_limit',
        'status',
        'return_condition',
        'issued_by_admin_id',
        'returned_to_admin_id',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'issue_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
            'return_date' => 'date:Y-m-d',
            'daily_fine_rate' => 'decimal:2',
            'max_fine_limit' => 'decimal:2',
        ];
    }

    public function copy(): BelongsTo
    {
        return $this->belongsTo(LibraryBookCopy::class, 'copy_id');
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(LibraryBook::class, 'book_id');
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(LibraryMembership::class, 'membership_id');
    }

    public function fines(): HasMany
    {
        return $this->hasMany(LibraryFine::class, 'issue_id');
    }
}
