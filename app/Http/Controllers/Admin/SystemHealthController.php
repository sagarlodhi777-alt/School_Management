<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemBackup;
use App\Services\SystemHealthService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class SystemHealthController extends Controller
{
    public function __construct(
        private readonly SystemHealthService $healthService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/SystemHealth', [
            'metrics' => $this->healthService->getMetrics(),
        ]);
    }

    public function createBackup(): RedirectResponse
    {
        $backup = $this->healthService->createDatabaseBackup((int) Auth::guard('admin')->id());

        return back()->with('status', "Backup '{$backup->backup_name}' created and SHA-256 verified.");
    }

    public function downloadBackup(SystemBackup $backup): BinaryFileResponse
    {
        if (! $backup->file_path || ! Storage::disk($backup->disk ?: 'local')->exists($backup->file_path)) {
            abort(404, 'Backup file not found.');
        }

        abort_unless($this->healthService->verifyBackupIntegrity($backup), 422, 'Backup checksum verification failed.');

        return response()->download(
            Storage::disk($backup->disk ?: 'local')->path($backup->file_path),
            $backup->backup_name
        );
    }
}
