<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StaffDesignation extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'description',
        'is_teaching',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_teaching' => 'boolean',
        ];
    }

    public function staffMembers(): HasMany
    {
        return $this->hasMany(Staff::class, 'designation_id');
    }
}
