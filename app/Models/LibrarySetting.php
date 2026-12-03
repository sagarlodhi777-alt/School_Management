<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LibrarySetting extends Model
{
    protected $fillable = [
        'max_books_student',
        'max_books_staff',
        'student_borrow_days',
        'staff_borrow_days',
        'fine_per_day',
        'grace_period_days',
        'max_fine_limit',
        'reservation_expiry_days',
        'opening_time',
        'closing_time',
    ];

    protected function casts(): array
    {
        return [
            'fine_per_day' => 'decimal:2',
            'max_fine_limit' => 'decimal:2',
        ];
    }

    public static function current(): self
    {
        return static::firstOrCreate([], [
            'max_books_student' => 3,
            'max_books_staff' => 5,
            'student_borrow_days' => 14,
            'staff_borrow_days' => 30,
            'fine_per_day' => 1.00,
            'grace_period_days' => 0,
            'max_fine_limit' => 50.00,
            'reservation_expiry_days' => 3,
            'opening_time' => '08:00',
            'closing_time' => '17:00',
        ]);
    }
}
