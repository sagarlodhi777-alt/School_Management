<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryBookCopy extends Model
{
    use HasFactory;

    protected $fillable = [
        'book_id',
        'accession_number',
        'barcode',
        'qr_code',
        'shelf_location',
        'purchase_date',
        'purchase_price',
        'condition',
        'availability_status',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'purchase_date' => 'date:Y-m-d',
            'purchase_price' => 'decimal:2',
        ];
    }

    public function book(): BelongsTo
    {
        return $this->belongsTo(LibraryBook::class, 'book_id');
    }

    public function issues(): HasMany
    {
        return $this->hasMany(LibraryIssue::class, 'copy_id');
    }

    public function conditionLogs(): HasMany
    {
        return $this->hasMany(LibraryConditionLog::class, 'copy_id');
    }
}
