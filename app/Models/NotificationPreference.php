<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotificationPreference extends Model
{
    public const CATEGORIES = [
        'attendance',
        'fees',
        'exams',
        'homework',
        'transport',
        'library',
        'leave',
        'payroll',
        'announcements',
        'general',
    ];

    protected $fillable = [
        'user_type',
        'user_id',
        'category',
        'in_app_enabled',
        'email_enabled',
        'sms_enabled',
        'whatsapp_enabled',
    ];

    protected function casts(): array
    {
        return [
            'in_app_enabled' => 'boolean',
            'email_enabled' => 'boolean',
            'sms_enabled' => 'boolean',
            'whatsapp_enabled' => 'boolean',
        ];
    }
}
