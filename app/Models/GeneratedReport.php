<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GeneratedReport extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'report_key',
        'report_name',
        'category',
        'format',
        'orientation',
        'generated_by_type',
        'generated_by_id',
        'applied_filters',
        'selected_columns',
        'row_count',
        'status',
        'disk',
        'file_path',
        'file_name',
        'file_size',
        'download_count',
        'last_downloaded_at',
        'expires_at',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'applied_filters' => 'array',
            'selected_columns' => 'array',
            'last_downloaded_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }
}
