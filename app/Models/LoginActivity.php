<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class LoginActivity extends Model
{
        use BelongsToTenant;

public $timestamps = false;

    protected $fillable = [
        'guard',
        'user_id',
        'email',
        'ip_address',
        'user_agent',
        'status',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
        ];
    }
}
