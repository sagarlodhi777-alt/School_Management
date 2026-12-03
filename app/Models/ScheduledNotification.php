<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScheduledNotification extends Model
{
    protected $fillable = [
        'title',
        'message',
        'category',
        'priority',
        'channel',
        'target_audience',
        'scheduled_for',
        'timezone',
        'status',
        'executed_at',
        'dedupe_key',
        'created_by_admin_id',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_for' => 'datetime',
            'executed_at' => 'datetime',
        ];
    }
}
