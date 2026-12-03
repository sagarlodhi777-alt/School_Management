<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LibraryConditionLog extends Model
{
    protected $fillable = [
        'copy_id',
        'membership_id',
        'previous_condition',
        'new_condition',
        'description',
        'replacement_cost',
        'resolution_status',
        'reported_at',
        'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'replacement_cost' => 'decimal:2',
            'reported_at' => 'date:Y-m-d',
            'resolved_at' => 'date:Y-m-d',
        ];
    }

    public function copy(): BelongsTo
    {
        return $this->belongsTo(LibraryBookCopy::class, 'copy_id');
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(LibraryMembership::class, 'membership_id');
    }
}
