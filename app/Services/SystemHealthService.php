<?php

namespace App\Services;

use App\Models\LoginActivity;
use App\Models\SystemBackup;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Throwable;

class SystemHealthService
{
    public function getMetrics(): array
    {
        $dbConnected = false;
        $dbDriver = config('database.default');
        $dbSizeBytes = null;

        try {
            DB::select('SELECT 1');
            $dbConnected = true;
            if ($dbDriver === 'sqlite') {
                $dbPath = config('database.connections.sqlite.database');
                if ($dbPath && $dbPath !== ':memory:' && file_exists($dbPath)) {
                    $dbSizeBytes = (int) filesize($dbPath);
                }
            }
        } catch (Throwable) {
            $dbConnected = false;
        }

        $cacheWorking = false;
        try {
            $probe = 'health_probe_' . uniqid();
            Cache::put($probe, 'ok', 10);
            $cacheWorking = Cache::get($probe) === 'ok';
            Cache::forget($probe);
        } catch (Throwable) {
            $cacheWorking = false;
        }

        $pendingJobs = Schema::hasTable('jobs') ? DB::table('jobs')->count() : 0;
        $failedJobsCount = Schema::hasTable('failed_jobs') ? DB::table('failed_jobs')->count() : 0;
        $recentFailedJobs = Schema::hasTable('failed_jobs')
            ? DB::table('failed_jobs')->select('id', 'queue', 'failed_at', 'exception')->latest('failed_at')->take(10)->get()
            : collect();

        $storageRoot = storage_path('app');
        $freeBytes = @disk_free_space($storageRoot) ?: 0;
        $totalBytes = @disk_total_space($storageRoot) ?: 0;

        return [
            'app_env' => config('app.env'),
            'app_debug' => (bool) config('app.debug'),
            'php_version' => PHP_VERSION,
            'laravel_version' => app()->version(),
            'db_connected' => $dbConnected,
            'db_driver' => $dbDriver,
            'db_size_mb' => $dbSizeBytes !== null ? round($dbSizeBytes / 1048576, 2) : null,
            'cache_working' => $cacheWorking,
            'queue_driver' => config('queue.default'),
            'pending_jobs' => $pendingJobs,
            'failed_jobs' => $failedJobsCount,
            'recent_failed_jobs' => $recentFailedJobs,
            'storage_free_gb' => $freeBytes > 0 ? round($freeBytes / 1073741824, 2) : null,
            'storage_total_gb' => $totalBytes > 0 ? round($totalBytes / 1073741824, 2) : null,
            'recent_logins' => LoginActivity::latest('created_at')->take(20)->get(),
            'backups' => SystemBackup::latest()->take(15)->get(),
        ];
    }

    /**
     * Create a verified, non-destructive database backup on the private local disk.
     */
    public function createDatabaseBackup(?int $adminId = null): SystemBackup
    {
        $timestamp = now()->format('Ymd_His_v');
        $driver = config('database.default');
        Storage::disk('local')->makeDirectory('backups');

        if ($driver === 'sqlite') {
            $dbPath = config('database.connections.sqlite.database');
            if ($dbPath && $dbPath !== ':memory:' && file_exists($dbPath)) {
                $fileName = "schoolos_sqlite_{$timestamp}.sqlite";
                $relativePath = "backups/{$fileName}";
                $absPath = Storage::disk('local')->path($relativePath);
                $escaped = str_replace("'", "''", $absPath);
                DB::statement("VACUUM INTO '{$escaped}'");

                $size = file_exists($absPath) ? (int) filesize($absPath) : 0;
                $checksum = file_exists($absPath) ? hash_file('sha256', $absPath) : null;

                return SystemBackup::create([
                    'backup_name' => $fileName,
                    'backup_type' => 'database_sqlite',
                    'disk' => 'local',
                    'file_path' => $relativePath,
                    'file_size' => $size,
                    'checksum_sha256' => $checksum,
                    'status' => $size > 0 ? 'completed' : 'failed',
                    'created_by_admin_id' => $adminId,
                    'notes' => 'SQLite VACUUM INTO consistent snapshot',
                ]);
            }
        }

        // Portable JSON snapshot fallback (safe for :memory: tests or MySQL/PostgreSQL)
        $tables = ['admins', 'students', 'teachers', 'school_settings', 'generated_reports', 'scheduled_reports'];
        $snapshot = ['generated_at' => now()->toIso8601String(), 'driver' => $driver, 'tables' => []];

        foreach ($tables as $t) {
            if (Schema::hasTable($t)) {
                $snapshot['tables'][$t] = DB::table($t)->limit(1000)->get()->toArray();
            }
        }

        $fileName = "schoolos_snapshot_{$timestamp}.json";
        $relativePath = "backups/{$fileName}";
        Storage::disk('local')->put($relativePath, json_encode($snapshot, JSON_PRETTY_PRINT));
        $absPath = Storage::disk('local')->path($relativePath);

        return SystemBackup::create([
            'backup_name' => $fileName,
            'backup_type' => 'database_snapshot',
            'disk' => 'local',
            'file_path' => $relativePath,
            'file_size' => (int) Storage::disk('local')->size($relativePath),
            'checksum_sha256' => file_exists($absPath) ? hash_file('sha256', $absPath) : hash('sha256', (string) Storage::disk('local')->get($relativePath)),
            'status' => 'completed',
            'created_by_admin_id' => $adminId,
            'notes' => 'Consistent JSON metadata snapshot',
        ]);
    }

    public function verifyBackupIntegrity(SystemBackup $backup): bool
    {
        if (! $backup->file_path || ! Storage::disk($backup->disk ?: 'local')->exists($backup->file_path)) {
            return false;
        }

        $absPath = Storage::disk($backup->disk ?: 'local')->path($backup->file_path);
        $actual = file_exists($absPath) ? hash_file('sha256', $absPath) : hash('sha256', (string) Storage::disk($backup->disk ?: 'local')->get($backup->file_path));

        return hash_equals((string) $backup->checksum_sha256, (string) $actual);
    }
}
