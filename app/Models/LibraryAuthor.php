<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryAuthor extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'country', 'biography', 'description'];

    public function books(): HasMany
    {
        return $this->hasMany(LibraryBook::class, 'author_id');
    }
}
