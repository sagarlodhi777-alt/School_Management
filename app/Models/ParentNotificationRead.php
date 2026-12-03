<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ParentNotificationRead extends Model
{
    protected $fillable = [
        'parent_id',
        'school_notification_id',
        'read_at',
    ];

    protected function casts(): array
    {
        return [
            'read_at' => 'datetime',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(ParentAccount::class, 'parent_id');
    }

    public function notification(): BelongsTo
    {
        return $this->belongsTo(SchoolNotification::class, 'school_notification_id');
    }
}
