<?php

namespace App\Models;

use App\Models\Concerns\HasPanelAuthentication;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Student extends Authenticatable
{
    use HasFactory, HasPanelAuthentication, Notifiable, SoftDeletes;

    public const PANEL_KEY = 'student';

    public const PANEL_LABEL = 'Student Portal';

    public const PASSWORD_BROKER = 'students';

    protected $table = 'students';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
        'admission_no',
        'registration_number',
        'phone',
        'date_of_birth',
        'gender',
        'admission_date',
        'blood_group',
        'address',
        'guardian_name',
        'guardian_phone',
        'guardian_relation',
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
            'date_of_birth' => 'date:Y-m-d',
            'admission_date' => 'date:Y-m-d',
            'password' => 'hashed',
        ];
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(StudentEnrollment::class);
    }

    public function currentEnrollment(): HasOne
    {
        return $this->hasOne(StudentEnrollment::class)
            ->whereHas('academicYear', fn ($query) => $query->where('is_current', true))
            ->latestOfMany();
    }

    public function documents(): HasMany
    {
        return $this->hasMany(StudentDocument::class);
    }

    public function studentFees(): HasMany
    {
        return $this->hasMany(StudentFee::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(StudentAttendance::class);
    }

    public function parents(): BelongsToMany
    {
        return $this->belongsToMany(ParentAccount::class, 'parent_student', 'student_id', 'parent_id')
            ->withPivot([
                'relation',
                'is_primary',
                'can_view_academics',
                'can_view_fees',
                'can_apply_leave',
            ])
            ->withTimestamps();
    }

    public function leaveRequests(): HasMany
    {
        return $this->hasMany(StudentLeaveRequest::class);
    }

    public function transportAllocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class);
    }

    public function activeTransportAllocation(): HasOne
    {
        return $this->hasOne(StudentTransportAllocation::class)
            ->where('status', 'active')
            ->latestOfMany();
    }
}
