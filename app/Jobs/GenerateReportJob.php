<?php

namespace App\Jobs;

use App\Models\GeneratedReport;
use App\Services\Reporting\ReportExportService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Throwable;

class GenerateReportJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 2;

    public function __construct(
        public readonly int $generatedReportId
    ) {}

    public function handle(ReportExportService $exportService): void
    {
        $record = GeneratedReport::find($this->generatedReportId);
        if (! $record || $record->status === 'completed') {
            return;
        }

        try {
            $exportService->exportToStorage(
                $record->report_key,
                $record->format,
                $record->generated_by_type,
                (int) $record->generated_by_id,
                $record->applied_filters ?? [],
                $record->selected_columns,
                $record->orientation ?? 'portrait',
                $record
            );
        } catch (Throwable $e) {
            $record->update([
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ]);
        }
    }
}
