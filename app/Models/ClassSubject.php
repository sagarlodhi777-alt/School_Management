<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassSubject extends Model
{
    use HasFactory;

    protected $table = 'class_subjects';

    protected $fillable = [
        'academic_year_id',
        'school_class_id',
        'subject_id',
        'is_compulsory',
        'weekly_periods',
        'full_marks',
        'pass_marks',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_compulsory' => 'boolean',
            'weekly_periods' => 'integer',
            'full_marks' => 'integer',
            'pass_marks' => 'integer',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }
}

