<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScheduledReport extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'report_key',
        'report_name',
        'category',
        'format',
        'frequency',
        'filters',
        'recipient_type',
        'recipient_ids',
        'status',
        'next_run_at',
        'last_run_at',
        'last_status',
        'last_error',
        'dedupe_key',
        'created_by_admin_id',
    ];

    protected function casts(): array
    {
        return [
            'filters' => 'array',
            'recipient_ids' => 'array',
            'next_run_at' => 'datetime',
            'last_run_at' => 'datetime',
        ];
    }
}
