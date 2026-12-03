<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentEnrollment extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'school_class_id',
        'section_id',
        'roll_number',
        'status',
        'enrolled_at',
        'transfer_date',
        'transfer_reason',
        'transfer_certificate_no',
    ];

    protected function casts(): array
    {
        return [
            'enrolled_at' => 'date:Y-m-d',
            'transfer_date' => 'date:Y-m-d',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(Section::class);
    }
}

