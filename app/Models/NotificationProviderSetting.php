<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Contracts\Encryption\DecryptException;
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

    /**
     * Safely read decrypted provider config without crashing if APP_KEY changed.
     *
     * @return array<string, mixed>
     */
    public function safeConfig(): array
    {
        try {
            return $this->config ?? [];
        } catch (DecryptException) {
            return [];
        }
    }
}
