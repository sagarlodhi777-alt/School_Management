<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubscriptionHistory extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'tenant_id',
        'subscription_id',
        'old_plan_id',
        'new_plan_id',
        'action',
        'notes',
        'acted_by_type',
        'acted_by_id',
        'created_at',
    ];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}
