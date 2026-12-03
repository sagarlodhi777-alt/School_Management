<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class NotificationProviderSetting extends Model
{
        use BelongsToTenant;

protected $fillable = [
        'channel',
        'provider_name',
        'is_enabled',
        'config',
    ];

    protected function casts(): array
    {
        return [
            'is_enabled' => 'boolean',
            'config' => 'encrypted:array',
        ];
    }
}
