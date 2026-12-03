<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransportDriver extends Model
{
        use BelongsToTenant;

use HasFactory, SoftDeletes;

    protected $fillable = [
        'full_name',
        'photo_path',
        'contact_number',
        'email',
        'address',
        'date_of_birth',
        'license_number',
        'license_expiry_date',
        'joining_date',
        'emergency_contact',
        'experience_years',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date:Y-m-d',
            'license_expiry_date' => 'date:Y-m-d',
            'joining_date' => 'date:Y-m-d',
        ];
    }

    public function isLicenseValid(): bool
    {
        return $this->license_expiry_date !== null && $this->license_expiry_date->toDateString() >= now()->toDateString();
    }

    public function documents(): HasMany
    {
        return $this->hasMany(TransportDriverDocument::class, 'driver_id');
    }

    public function routes(): HasMany
    {
        return $this->hasMany(TransportRoute::class, 'driver_id');
    }
}
