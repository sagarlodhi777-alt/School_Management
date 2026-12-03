<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SalaryComponent extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'type',
        'calculation_type',
        'default_amount',
        'is_statutory',
        'requires_manual_verification',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'default_amount' => 'decimal:2',
            'is_statutory' => 'boolean',
            'requires_manual_verification' => 'boolean',
        ];
    }
}
