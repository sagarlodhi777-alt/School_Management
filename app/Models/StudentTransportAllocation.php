<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentTransportAllocation extends Model
{
        use BelongsToTenant;

use HasFactory;

    protected $fillable = [
        'student_id',
        'academic_year_id',
        'route_id',
        'vehicle_id',
        'pickup_stop_id',
        'drop_stop_id',
        'transport_fee_amount',
        'billing_frequency',
        'start_date',
        'end_date',
        'status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'transport_fee_amount' => 'decimal:2',
            'start_date' => 'date:Y-m-d',
            'end_date' => 'date:Y-m-d',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function route(): BelongsTo
    {
        return $this->belongsTo(TransportRoute::class, 'route_id');
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(TransportVehicle::class, 'vehicle_id');
    }

    public function pickupStop(): BelongsTo
    {
        return $this->belongsTo(TransportRouteStop::class, 'pickup_stop_id');
    }

    public function dropStop(): BelongsTo
    {
        return $this->belongsTo(TransportRouteStop::class, 'drop_stop_id');
    }

    public function studentFees(): HasMany
    {
        return $this->hasMany(StudentFee::class, 'transport_allocation_id');
    }
}
