<?php

namespace App\Services\Reporting;

use App\Models\GeneratedReport;
use App\Models\SchoolSetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use OpenSpout\Common\Entity\Row;
use OpenSpout\Writer\CSV\Writer as CsvWriter;
use OpenSpout\Writer\XLSX\Writer as XlsxWriter;

class ReportExportService
{
    public function __construct(
        private readonly ReportService $reportService
    ) {}

    /**
     * Prevent spreadsheet formula injection (=, +, -, @, tab, CR) on string cells.
     */
    public function sanitizeSpreadsheetCell(mixed $value): mixed
    {
        if (is_int($value) || is_float($value)) {
            return $value;
        }

        $str = (string) ($value ?? '');
        if ($str === '') {
            return '';
        }

        if (is_numeric($str) && ! str_starts_with($str, '+') && ! str_starts_with($str, '-')) {
            return str_contains($str, '.') ? (float) $str : (int) $str;
        }

        $first = $str[0];
        if (in_array($first, ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $str;
        }

        return $str;
    }

    /**
     * Generate and store a report file (pdf, xlsx, csv) on the private local disk.
     */
    public function exportToStorage(
        string $reportKey,
        string $format,
        string $role,
        int $actorId,
        array $filters = [],
        ?array $selectedColumns = null,
        string $orientation = 'portrait',
        ?GeneratedReport $existingRecord = null
    ): GeneratedReport {
        $result = $this->reportService->run($reportKey, $role, $actorId, $filters, $selectedColumns);
        $definition = $result['definition'];
        $columns = $result['columns'];
        $rows = $result['rows'];
        $summary = $result['summary'];

        $retentionDays = max(1, (int) (SchoolSetting::where('key', 'report_retention_days')->value('value') ?? 30));
        $slug = Str::slug($definition['name']);
        $timestamp = now()->format('Ymd_His');
        $extension = in_array($format, ['pdf', 'xlsx', 'csv'], true) ? $format : 'pdf';
        $tenantPrefix = \App\Services\Tenancy\TenantContext::id() ? 'tenant_' . \App\Services\Tenancy\TenantContext::id() . '/' : '';
        $fileName = "{$slug}_{$timestamp}.{$extension}";
        $relativePath = "reports/{$tenantPrefix}{$role}/{$actorId}/{$fileName}";

        Storage::disk('local')->makeDirectory("reports/{$tenantPrefix}{$role}/{$actorId}");
        $absolutePath = Storage::disk('local')->path($relativePath);

        if ($extension === 'pdf') {
            $school = SchoolSetting::getAllAsMap();
            $pdf = Pdf::loadView('reports.pdf', [
                'reportName' => $definition['name'],
                'template' => $definition['template'] ?? 'student',
                'school' => $school,
                'generatedAt' => now()->format('Y-m-d H:i:s'),
                'filters' => $filters,
                'columns' => $columns,
                'rows' => $rows,
                'summary' => $summary,
            ])->setPaper('a4', $orientation === 'landscape' ? 'landscape' : 'portrait');

            $pdf->save($absolutePath);
        } elseif ($extension === 'xlsx') {
            $writer = new XlsxWriter();
            $writer->openToFile($absolutePath);
            $writer->addRow(Row::fromValues(array_values($columns)));

            foreach ($rows as $row) {
                $cells = [];
                foreach (array_keys($columns) as $colKey) {
                    $cells[] = $this->sanitizeSpreadsheetCell($row[$colKey] ?? '');
                }
                $writer->addRow(Row::fromValues($cells));
            }

            $writer->close();
        } else {
            $writer = new CsvWriter();
            $writer->openToFile($absolutePath);
            $writer->addRow(Row::fromValues(array_values($columns)));

            foreach ($rows as $row) {
                $cells = [];
                foreach (array_keys($columns) as $colKey) {
                    $cells[] = $this->sanitizeSpreadsheetCell($row[$colKey] ?? '');
                }
                $writer->addRow(Row::fromValues($cells));
            }

            $writer->close();
        }

        $fileSize = file_exists($absolutePath) ? (int) filesize($absolutePath) : 0;

        $attributes = [
            'report_key' => $reportKey,
            'report_name' => $definition['name'],
            'category' => $definition['category'],
            'format' => $extension,
            'orientation' => $orientation === 'landscape' ? 'landscape' : 'portrait',
            'generated_by_type' => $role,
            'generated_by_id' => $actorId,
            'applied_filters' => $filters,
            'selected_columns' => array_keys($columns),
            'row_count' => count($rows),
            'status' => 'completed',
            'disk' => 'local',
            'file_path' => $relativePath,
            'file_name' => $fileName,
            'file_size' => $fileSize,
            'expires_at' => now()->addDays($retentionDays),
            'error_message' => null,
        ];

        if ($existingRecord) {
            $existingRecord->update($attributes);

            return $existingRecord->fresh();
        }

        return GeneratedReport::create($attributes);
    }
}
