<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryMembership extends Model
{
    use HasFactory;

    protected $fillable = [
        'membership_number',
        'member_type',
        'student_id',
        'staff_id',
        'teacher_id',
        'start_date',
        'expiry_date',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date:Y-m-d',
            'expiry_date' => 'date:Y-m-d',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function issues(): HasMany
    {
        return $this->hasMany(LibraryIssue::class, 'membership_id');
    }

    public function fines(): HasMany
    {
        return $this->hasMany(LibraryFine::class, 'membership_id');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(LibraryReservation::class, 'membership_id');
    }

    public function getMemberNameAttribute(): string
    {
        return $this->student?->name
            ?? $this->staff?->full_name
            ?? $this->teacher?->name
            ?? 'Member';
    }
}
