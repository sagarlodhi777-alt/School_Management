<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateReportJob;
use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\Examination;
use App\Models\GeneratedReport;
use App\Models\ParentAccount;
use App\Models\ScheduledReport;
use App\Models\SchoolClass;
use App\Models\SchoolSetting;
use App\Models\Section;
use App\Models\Teacher;
use App\Services\Reporting\ReportCatalog;
use App\Services\Reporting\ReportExportService;
use App\Services\Reporting\ReportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportCenterController extends Controller
{
    public function __construct(
        private readonly ReportService $reportService,
        private readonly ReportExportService $exportService
    ) {}

    private function resolveActor(): array
    {
        foreach (['admin', 'accountant', 'teacher', 'student', 'parent'] as $guard) {
            if (Auth::guard($guard)->check()) {
                return [$guard, (int) Auth::guard($guard)->id()];
            }
        }

        abort(403);
    }

    public function index(Request $request): Response
    {
        [$role, $actorId] = $this->resolveActor();
        $catalog = ReportCatalog::forRole($role);

        $selectedKey = $request->string('report_key')->value();
        if (! $selectedKey || ! isset($catalog[$selectedKey])) {
            $selectedKey = array_key_first($catalog);
        }

        $filters = $request->only([
            'academic_year_id',
            'school_class_id',
            'section_id',
            'examination_id',
            'student_id',
            'gender',
            'status',
            'payment_method',
            'date_from',
            'date_to',
            'search',
            'sort_by',
            'sort_dir',
        ]);

        $selectedColumns = $request->input('columns');
        if (is_string($selectedColumns)) {
            $selectedColumns = array_filter(explode(',', $selectedColumns));
        }

        $preview = null;
        if ($selectedKey && $request->boolean('preview', true)) {
            $preview = $this->reportService->run($selectedKey, $role, $actorId, $filters, is_array($selectedColumns) ? $selectedColumns : null);
        }

        $historyQuery = GeneratedReport::query()->latest();
        if ($role !== 'admin') {
            $historyQuery->where('generated_by_type', $role)->where('generated_by_id', $actorId);
        }

        $historySearch = $request->string('history_search')->trim()->value();
        if ($historySearch !== '') {
            $historyQuery->where('report_name', 'like', "%{$historySearch}%");
        }

        $studentsForFilter = [];
        if ($role === 'parent') {
            $parent = ParentAccount::find($actorId);
            $studentsForFilter = $parent ? $parent->children()->select('students.id', 'students.name', 'students.admission_no')->get() : [];
        }

        return Inertia::render('Reports/Center', [
            'panel' => $role,
            'stats' => $this->reportService->getDashboardStats($role, $actorId),
            'catalog' => $catalog,
            'selectedKey' => $selectedKey,
            'filters' => $filters,
            'preview' => $preview,
            'history' => $historyQuery->take(25)->get(),
            'schedules' => $role === 'admin' ? ScheduledReport::latest()->take(20)->get() : [],
            'retentionDays' => (int) (SchoolSetting::where('key', 'report_retention_days')->value('value') ?? 30),
            'options' => [
                'academicYears' => AcademicYear::orderByDesc('is_current')->get(['id', 'name', 'is_current']),
                'classes' => SchoolClass::orderBy('numeric_level')->get(['id', 'name']),
                'sections' => Section::orderBy('name')->get(['id', 'name', 'school_class_id']),
                'examinations' => Examination::latest()->get(['id', 'name', 'results_published']),
                'children' => $studentsForFilter,
                'admins' => $role === 'admin' ? Admin::select('id', 'name')->get() : [],
                'accountants' => $role === 'admin' ? Accountant::select('id', 'name')->get() : [],
                'teachers' => $role === 'admin' ? Teacher::select('id', 'name')->get() : [],
            ],
        ]);
    }

    public function generate(Request $request): RedirectResponse
    {
        [$role, $actorId] = $this->resolveActor();

        $validated = $request->validate([
            'report_key' => ['required', 'string', 'max:80'],
            'format' => ['required', Rule::in(['pdf', 'xlsx', 'csv'])],
            'orientation' => ['nullable', Rule::in(['portrait', 'landscape'])],
            'filters' => ['nullable', 'array'],
            'columns' => ['nullable', 'array'],
            'async' => ['nullable', 'boolean'],
        ]);

        abort_unless(ReportCatalog::canAccess($validated['report_key'], $role), 403);

        $definition = ReportCatalog::find($validated['report_key']);
        $filters = $validated['filters'] ?? [];
        $columns = $validated['columns'] ?? null;
        $orientation = $validated['orientation'] ?? 'portrait';

        // Enforce student/parent IDOR check up-front even when async=true
        $this->reportService->run($validated['report_key'], $role, $actorId, $filters, $columns);

        if (! empty($validated['async'])) {
            $record = GeneratedReport::create([
                'report_key' => $validated['report_key'],
                'report_name' => $definition['name'],
                'category' => $definition['category'],
                'format' => $validated['format'],
                'orientation' => $orientation,
                'generated_by_type' => $role,
                'generated_by_id' => $actorId,
                'applied_filters' => $filters,
                'selected_columns' => $columns,
                'status' => 'pending',
            ]);

            GenerateReportJob::dispatch($record->id);

            return back()->with('status', 'Report queued for background generation.');
        }

        $record = $this->exportService->exportToStorage(
            $validated['report_key'],
            $validated['format'],
            $role,
            $actorId,
            $filters,
            $columns,
            $orientation
        );

        return back()->with('status', "Generated {$record->file_name} ({$record->row_count} rows).");
    }

    public function download(GeneratedReport $report): BinaryFileResponse
    {
        [$role, $actorId] = $this->resolveActor();

        $isOwner = $report->generated_by_type === $role && (int) $report->generated_by_id === $actorId;
        abort_unless($isOwner || $role === 'admin', 403);
        abort_unless(ReportCatalog::canAccess($report->report_key, $role), 403);

        if ($report->status !== 'completed' || ! $report->file_path || ! Storage::disk($report->disk ?: 'local')->exists($report->file_path)) {
            abort(404, 'Report file is no longer available or has expired.');
        }

        $report->increment('download_count');
        $report->update(['last_downloaded_at' => now()]);

        return response()->download(
            Storage::disk($report->disk ?: 'local')->path($report->file_path),
            $report->file_name
        );
    }

    public function destroyHistory(GeneratedReport $report): RedirectResponse
    {
        [$role, $actorId] = $this->resolveActor();
        $isOwner = $report->generated_by_type === $role && (int) $report->generated_by_id === $actorId;
        abort_unless($isOwner || $role === 'admin', 403);

        if ($report->file_path && Storage::disk($report->disk ?: 'local')->exists($report->file_path)) {
            Storage::disk($report->disk ?: 'local')->delete($report->file_path);
        }

        $report->delete();

        return back()->with('status', 'Report history entry deleted.');
    }

    public function storeSchedule(Request $request): RedirectResponse
    {
        $adminId = (int) Auth::guard('admin')->id();

        $validated = $request->validate([
            'report_key' => ['required', 'string', 'max:80'],
            'format' => ['required', Rule::in(['pdf', 'xlsx', 'csv'])],
            'frequency' => ['required', Rule::in(['daily', 'weekly', 'monthly', 'academic_year'])],
            'recipient_type' => ['required', Rule::in(['admin', 'accountant', 'teacher'])],
            'recipient_ids' => ['required', 'array', 'min:1'],
            'recipient_ids.*' => ['integer'],
            'filters' => ['nullable', 'array'],
        ]);

        $def = ReportCatalog::find($validated['report_key']);
        abort_unless($def !== null, 404);
        abort_unless(ReportCatalog::canAccess($validated['report_key'], $validated['recipient_type']), 403, 'Selected recipient role is not authorized for this report.');

        ScheduledReport::create([
            'report_key' => $validated['report_key'],
            'report_name' => $def['name'],
            'category' => $def['category'],
            'format' => $validated['format'],
            'frequency' => $validated['frequency'],
            'filters' => $validated['filters'] ?? [],
            'recipient_type' => $validated['recipient_type'],
            'recipient_ids' => $validated['recipient_ids'],
            'status' => 'active',
            'next_run_at' => now(),
            'created_by_admin_id' => $adminId,
        ]);

        return back()->with('status', 'Scheduled report created.');
    }

    public function toggleSchedule(ScheduledReport $schedule): RedirectResponse
    {
        $schedule->update([
            'status' => $schedule->status === 'active' ? 'paused' : 'active',
        ]);

        return back()->with('status', 'Schedule status updated.');
    }

    public function updateRetention(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'retention_days' => ['required', 'integer', 'min:1', 'max:365'],
        ]);

        SchoolSetting::updateOrCreate(
            ['key' => 'report_retention_days'],
            ['value' => (string) $validated['retention_days'], 'group' => 'reports']
        );

        return back()->with('status', 'Report retention period updated.');
    }
}
