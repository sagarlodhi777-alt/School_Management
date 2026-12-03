<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class SchoolSetting extends Model
{
        use BelongsToTenant;

protected $fillable = [
        'key',
        'value',
        'group',
    ];

    public static function getAllAsMap(): array
    {
        return static::query()->pluck('value', 'key')->toArray();
    }
}

