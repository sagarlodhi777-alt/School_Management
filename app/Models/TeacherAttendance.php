<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherAttendance extends Model
{
    use HasFactory;

    public const STATUSES = ['present', 'absent', 'late', 'leave'];

    protected $fillable = [
        'teacher_id',
        'attendance_date',
        'status',
        'remarks',
        'marked_by_admin_id',
    ];

    protected function casts(): array
    {
        return [
            'attendance_date' => 'date:Y-m-d',
        ];
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function markedByAdmin(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'marked_by_admin_id');
    }
}

