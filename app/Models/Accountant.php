<?php

namespace App\Models;

use App\Models\Concerns\HasPanelAuthentication;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Accountant extends Authenticatable
{
    use HasFactory, HasPanelAuthentication, Notifiable;

    public const PANEL_KEY = 'accountant';

    public const PANEL_LABEL = 'Accountant Panel';

    public const PASSWORD_BROKER = 'accountants';

    protected $table = 'accountants';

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
        'designation',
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

    public function staff(): HasOne
    {
        return $this->hasOne(Staff::class, 'accountant_id');
    }
}

