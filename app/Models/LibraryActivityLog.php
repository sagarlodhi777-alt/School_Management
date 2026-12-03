<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LibraryActivityLog extends Model
{
    public $timestamps = false;

    protected $fillable = ['action', 'description', 'actor_type', 'actor_id', 'created_at'];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}
