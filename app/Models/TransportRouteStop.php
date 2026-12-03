<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TransportRouteStop extends Model
{
    use HasFactory;

    protected $fillable = [
        'route_id',
        'stop_name',
        'stop_code',
        'location_description',
        'pickup_time',
        'drop_time',
        'stop_order',
        'remarks',
    ];

    public function route(): BelongsTo
    {
        return $this->belongsTo(TransportRoute::class, 'route_id');
    }

    public function pickupAllocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class, 'pickup_stop_id');
    }

    public function dropAllocations(): HasMany
    {
        return $this->hasMany(StudentTransportAllocation::class, 'drop_stop_id');
    }
}
