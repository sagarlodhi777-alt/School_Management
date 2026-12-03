<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransportVehicle extends Model
{
        use BelongsToTenant;

use HasFactory, SoftDeletes;

    protected $fillable = [
        'registration_number',
        'name',
        'vehicle_type',
        'manufacturer',
        'model',
        'manufacturing_year',
        'seating_capacity',
        'fuel_type',
        'color',
        'insurance_expiry_date',
        'fitness_expiry_date',
        'permit_expiry_date',
        'pollution_expiry_date',
        'purchase_date',
        'status',
        'image_path',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'insurance_expiry_date' => 'date:Y-m-d',
            'fitness_expiry_date' => 'date:Y-m-d',
            'permit_expiry_date' => 'date:Y-m-d',
            'pollution_expiry_date' => 'date:Y-m-d',
            'purchase_date' => 'date:Y-m-d',
        ];
    }

    public function routes(): HasMany
    {
        return $this->hasMany(TransportRoute::class, 'vehicle_id');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class, 'vehicle_id');
    }

    public function activeAllocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class, 'vehicle_id')->where('status', 'active');
    }

    public function maintenances(): HasMany
    {
        return $this->hasMany(TransportVehicleMaintenance::class, 'vehicle_id');
    }
}
