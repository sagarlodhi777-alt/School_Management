<?php

namespace App\Models;

use App\Models\Concerns\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class SystemBackup extends Model
{
        use BelongsToTenant;

protected $fillable = [
        'backup_name',
        'backup_type',
        'disk',
        'file_path',
        'file_size',
        'checksum_sha256',
        'status',
        'created_by_admin_id',
        'notes',
    ];
}
