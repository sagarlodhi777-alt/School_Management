<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolClass extends Model
{
        use BelongsToTenant;

use HasFactory, SoftDeletes;

    protected $table = 'school_classes';

    protected $fillable = [
        'name',
        'code',
        'numeric_level',
        'description',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'numeric_level' => 'integer',
        ];
    }

    public function sections(): HasMany
    {
        return $this->hasMany(Section::class);
    }

    public function classSubjects(): HasMany
    {
        return $this->hasMany(ClassSubject::class);
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'class_subjects')
            ->withPivot(['id', 'academic_year_id', 'is_compulsory', 'weekly_periods', 'full_marks', 'pass_marks', 'status'])
            ->withTimestamps();
    }
}

