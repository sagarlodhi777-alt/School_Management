<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StaffSalaryStructure extends Model
{
    use HasFactory;

    protected $fillable = [
        'staff_id',
        'basic_salary',
        'effective_from',
        'notes',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'basic_salary' => 'decimal:2',
            'effective_from' => 'date:Y-m-d',
        ];
    }

    public function staff(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'staff_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(StaffSalaryStructureItem::class, 'salary_structure_id');
    }
}
