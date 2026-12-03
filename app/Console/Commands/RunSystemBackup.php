<?php

namespace App\Console\Commands;

use App\Services\SystemHealthService;
use Illuminate\Console\Command;

class RunSystemBackup extends Command
{
    protected $signature = 'schoolos:backup';

    protected $description = 'Create a verified database backup on private local storage';

    public function handle(SystemHealthService $healthService): int
    {
        $backup = $healthService->createDatabaseBackup(null);
        $this->info("Backup created: {$backup->backup_name} ({$backup->file_size} bytes, SHA-256: {$backup->checksum_sha256})");

        return $backup->status === 'completed' ? self::SUCCESS : self::FAILURE;
    }
}
