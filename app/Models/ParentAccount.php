<?php

namespace App\Models;

use App\Models\Concerns\HasPanelAuthentication;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class ParentAccount extends Authenticatable
{
    use HasFactory, HasPanelAuthentication, Notifiable, SoftDeletes;

    public const PANEL_KEY = 'parent';

    public const PANEL_LABEL = 'Parent Portal';

    public const PASSWORD_BROKER = 'parents';

    protected $table = 'parents';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'occupation',
        'address',
        'status',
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
            'password' => 'hashed',
        ];
    }

    public function children(): BelongsToMany
    {
        return $this->belongsToMany(Student::class, 'parent_student', 'parent_id', 'student_id')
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
        return $this->hasMany(StudentLeaveRequest::class, 'parent_id');
    }

    public function teacherMessages(): HasMany
    {
        return $this->hasMany(ParentTeacherMessage::class, 'parent_id');
    }

    public function notificationReads(): HasMany
    {
        return $this->hasMany(ParentNotificationRead::class, 'parent_id');
    }
}
