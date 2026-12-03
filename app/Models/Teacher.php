<?php

namespace App\Models;

use App\Models\Concerns\HasPanelAuthentication;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Teacher extends Authenticatable
{
    use HasFactory, HasPanelAuthentication, Notifiable, SoftDeletes;

    public const PANEL_KEY = 'teacher';

    public const PANEL_LABEL = 'Teacher Panel';

    public const PASSWORD_BROKER = 'teachers';

    protected $table = 'teachers';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
        'employee_id',
        'phone',
        'department',
        'qualification',
        'joining_date',
        'specialization',
        'gender',
        'address',
    ];

    /**
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'joining_date' => 'date:Y-m-d',
            'password' => 'hashed',
        ];
    }

    public function documents(): HasMany
    {
        return $this->hasMany(TeacherDocument::class);
    }

    public function subjectAssignments(): HasMany
    {
        return $this->hasMany(TeacherSubjectAssignment::class);
    }

    public function classTeacherAssignments(): HasMany
    {
        return $this->hasMany(ClassTeacher::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(TeacherAttendance::class);
    }

    public function staff(): HasOne
    {
        return $this->hasOne(Staff::class, 'teacher_id');
    }
}
