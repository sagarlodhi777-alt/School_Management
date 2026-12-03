<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class TransportRoute extends Model
{
        use BelongsToTenant;

use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'starting_location',
        'destination',
        'description',
        'estimated_duration_minutes',
        'vehicle_id',
        'driver_id',
        'status',
    ];

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(TransportVehicle::class, 'vehicle_id');
    }

    public function driver(): BelongsTo
    {
        return $this->belongsTo(TransportDriver::class, 'driver_id');
    }

    public function stops(): HasMany
    {
        return $this->hasMany(TransportRouteStop::class, 'route_id')->orderBy('stop_order');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class, 'route_id');
    }

    public function feeConfigurations(): HasMany
    {
        return $this->hasMany(TransportFeeConfiguration::class, 'route_id');
    }
}
