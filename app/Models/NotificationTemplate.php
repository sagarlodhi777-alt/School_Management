<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NotificationTemplate extends Model
{
        use BelongsToTenant;

use HasFactory;

    public const SUPPORTED_VARIABLES = [
        'student_name',
        'parent_name',
        'staff_name',
        'school_name',
        'fee_amount',
        'due_date',
        'class_name',
        'exam_name',
        'payment_reference',
    ];

    protected $fillable = [
        'name',
        'code',
        'channel',
        'recipient_type',
        'subject',
        'body',
        'variables',
        'is_active',
        'version',
    ];

    protected function casts(): array
    {
        return [
            'variables' => 'array',
            'is_active' => 'boolean',
        ];
    }
}
