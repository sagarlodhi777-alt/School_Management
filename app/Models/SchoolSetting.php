<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SchoolSetting extends Model
{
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

