<?php

namespace App\Services\Reporting;

use App\Models\Examination;
use App\Models\ExamMark;
use App\Models\ExamSchedule;
use App\Models\Expense;
use App\Models\FeeDiscount;
use App\Models\FeePayment;
use App\Models\GeneratedReport;
use App\Models\LibraryBook;
use App\Models\LibraryFine;
use App\Models\LibraryIssue;
use App\Models\ParentAccount;
use App\Models\PayrollRecord;
use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Models\StaffLeaveApplication;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentFee;
use App\Models\StudentTransportAllocation;
use App\Models\TransportVehicle;
use Illuminate\Support\Collection;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class ReportService
{
    public function getDashboardStats(string $role, int $actorId): array
    {
        $available = ReportCatalog::forRole($role);
        $baseQuery = GeneratedReport::query();

        if (! in_array($role, ['admin', 'accountant'], true)) {
            $baseQuery->where('generated_by_type', $role)->where('generated_by_id', $actorId);
        }

        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();

        $moduleDistribution = (clone $baseQuery)
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category')
            ->toArray();

        $frequent = (clone $baseQuery)
            ->selectRaw('report_key, report_name, category, COUNT(*) as hits')
            ->groupBy('report_key', 'report_name', 'category')
            ->orderByDesc('hits')
            ->take(5)
            ->get();

        $recent = (clone $baseQuery)
            ->latest()
            ->take(8)
            ->get();

        return [
            'total_available' => count($available),
            'generated_today' => (clone $baseQuery)->whereDate('created_at', $today)->count(),
            'generated_month' => (clone $baseQuery)->whereDate('created_at', '>=', $monthStart)->count(),
            'pdf_count' => (clone $baseQuery)->where('format', 'pdf')->count(),
            'xlsx_count' => (clone $baseQuery)->where('format', 'xlsx')->count(),
            'csv_count' => (clone $baseQuery)->where('format', 'csv')->count(),
            'module_distribution' => $moduleDistribution,
            'frequent_reports' => $frequent,
            'recent_reports' => $recent,
        ];
    }

    /**
     * Execute a report and return ['definition', 'columns', 'rows', 'summary'].
     */
    public function run(string $reportKey, string $role, int $actorId, array $filters = [], ?array $selectedColumns = null): array
    {
        if (! ReportCatalog::canAccess($reportKey, $role)) {
            throw new AccessDeniedHttpException('You are not authorized to access this report.');
        }

        $definition = ReportCatalog::find($reportKey);
        $allColumns = $definition['columns'];

        // Validate selected columns against catalog allowlist
        $columns = $allColumns;
        if (! empty($selectedColumns)) {
            $filtered = array_intersect_key($allColumns, array_flip($selectedColumns));
            if (! empty($filtered)) {
                $columns = $filtered;
            }
        }

        $allowedStudentIds = $this->resolveAllowedStudentIds($role, $actorId, $filters);

        [$rawRows, $summary] = match ($reportKey) {
            'students.complete_list', 'students.class_wise' => $this->reportStudentsList($filters),
            'students.gender_wise' => $this->reportStudentsGender($filters),
            'students.admissions' => $this->reportStudentsList($filters + ['require_admission' => true]),
            'students.transfers_leaving' => $this->reportStudentsList($filters + ['statuses' => ['transferred', 'left', 'inactive']]),
            'students.fee_status' => $this->reportStudentFeeStatus($filters, $allowedStudentIds),
            'attendance.daily' => $this->reportAttendanceDaily($filters, $allowedStudentIds),
            'attendance.percentage' => $this->reportAttendancePercentage($filters, $allowedStudentIds),
            'attendance.absent_late' => $this->reportAttendanceDaily($filters + ['only_absent_late' => true], $allowedStudentIds),
            'attendance.staff' => $this->reportStaffAttendance($filters),
            'finance.fee_collection' => $this->reportFeeCollection($filters),
            'finance.pending_outstanding' => $this->reportPendingFees($filters),
            'finance.discounts' => $this->reportFeeDiscounts($filters),
            'finance.expenses' => $this->reportExpenses($filters),
            'finance.summary' => $this->reportFinancialSummary($filters),
            'examinations.schedule' => $this->reportExamSchedule($filters),
            'examinations.results' => $this->reportExamResults($filters, $role, $allowedStudentIds),
            'examinations.toppers' => $this->reportExamToppers($filters),
            'staff.directory' => $this->reportStaffDirectory($filters),
            'staff.leaves' => $this->reportStaffLeaves($filters),
            'staff.payroll' => $this->reportStaffPayroll($filters),
            'transport.allocations' => $this->reportTransportAllocations($filters),
            'transport.vehicles_expiry' => $this->reportTransportVehiclesExpiry($filters),
            'library.inventory' => $this->reportLibraryInventory($filters),
            'library.circulation' => $this->reportLibraryCirculation($filters),
            'library.fines' => $this->reportLibraryFines($filters),
            default => [[], []],
        };

        $rows = collect($rawRows);

        // Optional sorting
        $sortBy = $filters['sort_by'] ?? null;
        $sortDir = strtolower((string) ($filters['sort_dir'] ?? 'asc')) === 'desc' ? 'desc' : 'asc';
        if ($sortBy && array_key_exists($sortBy, $allColumns)) {
            $rows = $sortDir === 'desc' ? $rows->sortByDesc($sortBy)->values() : $rows->sortBy($sortBy)->values();
        }

        // Project only selected columns
        $columnKeys = array_keys($columns);
        $projected = $rows->map(function (array $row) use ($columnKeys) {
            $out = [];
            foreach ($columnKeys as $k) {
                $out[$k] = $row[$k] ?? '';
            }

            return $out;
        })->values()->all();

        return [
            'report_key' => $reportKey,
            'definition' => $definition,
            'columns' => $columns,
            'all_columns' => $allColumns,
            'rows' => $projected,
            'summary' => $summary,
        ];
    }

    /**
     * Enforce strict student/parent scoping to prevent IDOR across reports.
     *
     * @return array<int, int>|null Null means unrestricted (admin/teacher/accountant).
     */
    private function resolveAllowedStudentIds(string $role, int $actorId, array $filters): ?array
    {
        if ($role === 'student') {
            if (! empty($filters['student_id']) && (int) $filters['student_id'] !== $actorId) {
                throw new AccessDeniedHttpException('Students can only view their own reports.');
            }

            return [$actorId];
        }

        if ($role === 'parent') {
            $parent = ParentAccount::find($actorId);
            $childIds = $parent ? $parent->children()->pluck('students.id')->map(fn ($id) => (int) $id)->all() : [];

            if (! empty($filters['student_id'])) {
                $requestedId = (int) $filters['student_id'];
                if (! in_array($requestedId, $childIds, true)) {
                    throw new AccessDeniedHttpException('Parents can only view reports for their linked children.');
                }

                return [$requestedId];
            }

            return $childIds;
        }

        return ! empty($filters['student_id']) ? [(int) $filters['student_id']] : null;
    }

    private function reportStudentsList(array $filters): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $students = Student::query()
            ->with(['currentEnrollment.schoolClass', 'currentEnrollment.section'])
            ->when(! empty($filters['gender']), fn ($q) => $q->where('gender', $filters['gender']))
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['statuses']), fn ($q) => $q->whereIn('status', $filters['statuses']))
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('admission_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('admission_date', '<=', $filters['date_to']))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->whereHas('enrollments', fn ($eq) => $eq->where('school_class_id', $filters['school_class_id'])))
            ->when(! empty($filters['section_id']), fn ($q) => $q->whereHas('enrollments', fn ($eq) => $eq->where('section_id', $filters['section_id'])))
            ->when(! empty($filters['academic_year_id']), fn ($q) => $q->whereHas('enrollments', fn ($eq) => $eq->where('academic_year_id', $filters['academic_year_id'])))
            ->when($search !== '', fn ($q) => $q->where(fn ($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('admission_no', 'like', "%{$search}%")))
            ->orderBy('name')
            ->get();

        $rows = $students->map(fn (Student $s) => [
            'admission_no' => $s->admission_no ?? '-',
            'name' => $s->name,
            'class_name' => $s->currentEnrollment?->schoolClass?->name ?? 'Unassigned',
            'section_name' => $s->currentEnrollment?->section?->name ?? '-',
            'gender' => ucfirst((string) ($s->gender ?? 'Unspecified')),
            'admission_date' => $s->admission_date?->format('Y-m-d') ?? '-',
            'guardian_name' => $s->guardian_name ?? '-',
            'guardian_phone' => $s->guardian_phone ?? '-',
            'status' => ucfirst((string) $s->status),
        ])->all();

        return [$rows, ['Total Students' => count($rows)]];
    }

    private function reportStudentsGender(array $filters): array
    {
        $rows = Student::query()
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['gender']), fn ($q) => $q->where('gender', $filters['gender']))
            ->selectRaw("COALESCE(gender, 'unspecified') as gender, COUNT(*) as total_students, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_students")
            ->groupBy('gender')
            ->get()
            ->map(fn ($r) => [
                'gender' => ucfirst((string) $r->gender),
                'total_students' => (int) $r->total_students,
                'active_students' => (int) $r->active_students,
            ])
            ->all();

        return [$rows, ['Total Groups' => count($rows), 'Total Students' => array_sum(array_column($rows, 'total_students'))]];
    }

    private function reportStudentFeeStatus(array $filters, ?array $allowedStudentIds): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $fees = StudentFee::query()
            ->with(['student:id,name,admission_no'])
            ->when($allowedStudentIds !== null, fn ($q) => $q->whereIn('student_id', $allowedStudentIds))
            ->when(! empty($filters['academic_year_id']), fn ($q) => $q->where('academic_year_id', $filters['academic_year_id']))
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when($search !== '', fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('admission_no', 'like', "%{$search}%")))
            ->get()
            ->groupBy('student_id');

        $rows = [];
        $sumBilled = 0.0;
        $sumPaid = 0.0;

        foreach ($fees as $items) {
            $student = $items->first()->student;
            $billed = round((float) $items->sum('total_amount'), 2);
            $discount = round((float) $items->sum('discount_amount'), 2);
            $paid = round((float) $items->sum('paid_amount'), 2);
            $balance = max(0, round($billed - $discount - $paid, 2));

            $sumBilled += ($billed - $discount);
            $sumPaid += $paid;

            $rows[] = [
                'admission_no' => $student?->admission_no ?? '-',
                'student_name' => $student?->name ?? 'Unknown',
                'total_billed' => number_format($billed, 2, '.', ''),
                'discount_amount' => number_format($discount, 2, '.', ''),
                'paid_amount' => number_format($paid, 2, '.', ''),
                'balance_amount' => number_format($balance, 2, '.', ''),
                'status' => $balance <= 0 ? 'Paid' : ($paid > 0 ? 'Partial' : 'Pending'),
            ];
        }

        return [$rows, [
            'Net Billed' => number_format($sumBilled, 2, '.', ''),
            'Total Paid' => number_format($sumPaid, 2, '.', ''),
            'Total Balance' => number_format(max(0, $sumBilled - $sumPaid), 2, '.', ''),
        ]];
    }

    private function reportAttendanceDaily(array $filters, ?array $allowedStudentIds): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $records = StudentAttendance::query()
            ->with(['student:id,name,admission_no', 'schoolClass:id,name', 'section:id,name'])
            ->when($allowedStudentIds !== null, fn ($q) => $q->whereIn('student_id', $allowedStudentIds))
            ->when(! empty($filters['academic_year_id']), fn ($q) => $q->where('academic_year_id', $filters['academic_year_id']))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->where('school_class_id', $filters['school_class_id']))
            ->when(! empty($filters['section_id']), fn ($q) => $q->where('section_id', $filters['section_id']))
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('attendance_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('attendance_date', '<=', $filters['date_to']))
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['only_absent_late']), fn ($q) => $q->whereIn('status', ['absent', 'late']))
            ->when($search !== '', fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('name', 'like', "%{$search}%")->orWhere('admission_no', 'like', "%{$search}%")))
            ->latest('attendance_date')
            ->take(500)
            ->get();

        $rows = $records->map(fn (StudentAttendance $a) => [
            'attendance_date' => $a->attendance_date?->format('Y-m-d') ?? '-',
            'admission_no' => $a->student?->admission_no ?? '-',
            'student_name' => $a->student?->name ?? 'Unknown',
            'class_name' => $a->schoolClass?->name ?? '-',
            'section_name' => $a->section?->name ?? '-',
            'status' => ucfirst((string) $a->status),
            'remarks' => $a->remarks ?? '',
        ])->all();

        return [$rows, ['Total Records' => count($rows)]];
    }

    private function reportAttendancePercentage(array $filters, ?array $allowedStudentIds): array
    {
        $records = StudentAttendance::query()
            ->with(['student:id,name,admission_no', 'schoolClass:id,name'])
            ->when($allowedStudentIds !== null, fn ($q) => $q->whereIn('student_id', $allowedStudentIds))
            ->when(! empty($filters['academic_year_id']), fn ($q) => $q->where('academic_year_id', $filters['academic_year_id']))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->where('school_class_id', $filters['school_class_id']))
            ->when(! empty($filters['section_id']), fn ($q) => $q->where('section_id', $filters['section_id']))
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('attendance_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('attendance_date', '<=', $filters['date_to']))
            ->get()
            ->groupBy('student_id');

        $rows = [];
        foreach ($records as $items) {
            $first = $items->first();
            $present = $items->where('status', 'present')->count();
            $late = $items->where('status', 'late')->count();
            $absent = $items->where('status', 'absent')->count();
            $leave = $items->where('status', 'leave')->count();
            $total = $present + $late + $absent + $leave;
            $pct = $total > 0 ? round((($present + $late) / $total) * 100, 1) : 0.0;

            $rows[] = [
                'admission_no' => $first->student?->admission_no ?? '-',
                'student_name' => $first->student?->name ?? 'Unknown',
                'class_name' => $first->schoolClass?->name ?? '-',
                'present_days' => $present,
                'late_days' => $late,
                'absent_days' => $absent,
                'leave_days' => $leave,
                'total_days' => $total,
                'attendance_pct' => number_format($pct, 1) . '%',
            ];
        }

        return [$rows, ['Students Evaluated' => count($rows)]];
    }

    private function reportStaffAttendance(array $filters): array
    {
        $rows = StaffAttendance::query()
            ->with(['staff.department'])
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('attendance_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('attendance_date', '<=', $filters['date_to']))
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->latest('attendance_date')
            ->take(500)
            ->get()
            ->map(fn (StaffAttendance $a) => [
                'attendance_date' => $a->attendance_date?->format('Y-m-d') ?? '-',
                'employee_id' => $a->staff?->employee_id ?? '-',
                'staff_name' => $a->staff?->full_name ?? 'Unknown',
                'department' => $a->staff?->department?->name ?? '-',
                'status' => ucfirst((string) $a->status),
                'remarks' => $a->remarks ?? '',
            ])
            ->all();

        return [$rows, ['Total Records' => count($rows)]];
    }

    private function reportFeeCollection(array $filters): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $payments = FeePayment::query()
            ->with(['student:id,name,admission_no', 'studentFee:id,title'])
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('payment_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('payment_date', '<=', $filters['date_to']))
            ->when(! empty($filters['student_id']), fn ($q) => $q->where('student_id', $filters['student_id']))
            ->when(! empty($filters['payment_method']), fn ($q) => $q->where('payment_method', $filters['payment_method']))
            ->when($search !== '', fn ($q) => $q->where('receipt_number', 'like', "%{$search}%"))
            ->latest('payment_date')
            ->get();

        $total = round((float) $payments->sum('amount'), 2);
        $rows = $payments->map(fn (FeePayment $p) => [
            'receipt_number' => $p->receipt_number,
            'payment_date' => $p->payment_date?->format('Y-m-d') ?? '-',
            'admission_no' => $p->student?->admission_no ?? '-',
            'student_name' => $p->student?->name ?? 'Unknown',
            'fee_title' => $p->studentFee?->title ?? '-',
            'payment_method' => strtoupper((string) $p->payment_method),
            'amount' => number_format((float) $p->amount, 2, '.', ''),
        ])->all();

        return [$rows, ['Receipts Count' => count($rows), 'Total Collected' => number_format($total, 2, '.', '')]];
    }

    private function reportPendingFees(array $filters): array
    {
        $fees = StudentFee::query()
            ->with(['student:id,name,admission_no'])
            ->whereIn('status', ['pending', 'partial'])
            ->when(! empty($filters['academic_year_id']), fn ($q) => $q->where('academic_year_id', $filters['academic_year_id']))
            ->when(! empty($filters['student_id']), fn ($q) => $q->where('student_id', $filters['student_id']))
            ->orderBy('due_date')
            ->get();

        $totalOutstanding = 0.0;
        $rows = $fees->map(function (StudentFee $f) use (&$totalOutstanding) {
            $net = round((float) $f->total_amount - (float) $f->discount_amount, 2);
            $paid = round((float) $f->paid_amount, 2);
            $balance = max(0, round($net - $paid, 2));
            $totalOutstanding += $balance;

            return [
                'admission_no' => $f->student?->admission_no ?? '-',
                'student_name' => $f->student?->name ?? 'Unknown',
                'title' => $f->title,
                'due_date' => $f->due_date?->format('Y-m-d') ?? '-',
                'net_amount' => number_format($net, 2, '.', ''),
                'paid_amount' => number_format($paid, 2, '.', ''),
                'balance_amount' => number_format($balance, 2, '.', ''),
                'status' => ucfirst((string) $f->status),
            ];
        })->all();

        return [$rows, ['Pending Invoices' => count($rows), 'Total Outstanding' => number_format($totalOutstanding, 2, '.', '')]];
    }

    private function reportFeeDiscounts(array $filters): array
    {
        $discounts = FeeDiscount::query()
            ->with(['student:id,name,admission_no'])
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('created_at', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('created_at', '<=', $filters['date_to']))
            ->latest()
            ->get();

        $total = round((float) $discounts->sum('amount'), 2);
        $rows = $discounts->map(fn (FeeDiscount $d) => [
            'admission_no' => $d->student?->admission_no ?? '-',
            'student_name' => $d->student?->name ?? 'Unknown',
            'title' => $d->title,
            'discount_type' => ucfirst((string) $d->discount_type),
            'amount' => number_format((float) $d->amount, 2, '.', ''),
            'reason' => $d->reason ?? '',
        ])->all();

        return [$rows, ['Total Discounts' => count($rows), 'Discount Sum' => number_format($total, 2, '.', '')]];
    }

    private function reportExpenses(array $filters): array
    {
        $expenses = Expense::query()
            ->with('category:id,name')
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('expense_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('expense_date', '<=', $filters['date_to']))
            ->when(! empty($filters['payment_method']), fn ($q) => $q->where('payment_method', $filters['payment_method']))
            ->latest('expense_date')
            ->get();

        $total = round((float) $expenses->sum('amount'), 2);
        $rows = $expenses->map(fn (Expense $e) => [
            'expense_date' => $e->expense_date?->format('Y-m-d') ?? '-',
            'category_name' => $e->category?->name ?? '-',
            'title' => $e->title,
            'payment_method' => strtoupper((string) $e->payment_method),
            'reference_no' => $e->reference_no ?? '-',
            'amount' => number_format((float) $e->amount, 2, '.', ''),
        ])->all();

        return [$rows, ['Expense Entries' => count($rows), 'Total Expenses' => number_format($total, 2, '.', '')]];
    }

    private function reportFinancialSummary(array $filters): array
    {
        $collected = round((float) FeePayment::query()
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('payment_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('payment_date', '<=', $filters['date_to']))
            ->sum('amount'), 2);

        $expenses = round((float) Expense::query()
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('expense_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('expense_date', '<=', $filters['date_to']))
            ->sum('amount'), 2);

        $billed = round((float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net'), 2);
        $totalPaidAll = round((float) StudentFee::sum('paid_amount'), 2);
        $outstanding = max(0, round($billed - $totalPaidAll, 2));
        $netSurplus = round($collected - $expenses, 2);

        $rows = [
            ['metric' => 'Total Fee Billed (Net of Discounts)', 'amount' => number_format($billed, 2, '.', ''), 'notes' => 'All student fee invoices'],
            ['metric' => 'Fee Collected (Selected Period)', 'amount' => number_format($collected, 2, '.', ''), 'notes' => 'Verified FeePayment receipts'],
            ['metric' => 'Total Outstanding Receivables', 'amount' => number_format($outstanding, 2, '.', ''), 'notes' => 'Unpaid & partial student fees'],
            ['metric' => 'Total Expenses (Selected Period)', 'amount' => number_format($expenses, 2, '.', ''), 'notes' => 'Recorded operational & payroll expenses'],
            ['metric' => 'Net Cash Surplus / Deficit', 'amount' => number_format($netSurplus, 2, '.', ''), 'notes' => 'Fee Collected minus Expenses'],
        ];

        return [$rows, ['Net Surplus' => number_format($netSurplus, 2, '.', '')]];
    }

    private function reportExamSchedule(array $filters): array
    {
        $rows = ExamSchedule::query()
            ->with(['examination:id,name', 'schoolClass:id,name', 'subject:id,name'])
            ->when(! empty($filters['examination_id']), fn ($q) => $q->where('examination_id', $filters['examination_id']))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->where('school_class_id', $filters['school_class_id']))
            ->orderBy('exam_date')
            ->get()
            ->map(fn (ExamSchedule $s) => [
                'exam_name' => $s->examination?->name ?? '-',
                'class_name' => $s->schoolClass?->name ?? '-',
                'subject_name' => $s->subject?->name ?? '-',
                'exam_date' => $s->exam_date?->format('Y-m-d') ?? '-',
                'full_marks' => number_format((float) $s->full_marks, 2, '.', ''),
                'pass_marks' => number_format((float) $s->pass_marks, 2, '.', ''),
                'room_number' => $s->room_number ?? '-',
            ])
            ->all();

        return [$rows, ['Scheduled Papers' => count($rows)]];
    }

    private function reportExamResults(array $filters, string $role, ?array $allowedStudentIds): array
    {
        $marks = ExamMark::query()
            ->with(['student:id,name,admission_no', 'schedule.examination', 'schedule.subject'])
            ->when($allowedStudentIds !== null, fn ($q) => $q->whereIn('student_id', $allowedStudentIds))
            ->when(in_array($role, ['student', 'parent'], true), fn ($q) => $q->whereHas('schedule.examination', fn ($eq) => $eq->where('results_published', true)))
            ->when(! empty($filters['examination_id']), fn ($q) => $q->whereHas('schedule', fn ($sq) => $sq->where('examination_id', $filters['examination_id'])))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->whereHas('schedule', fn ($sq) => $sq->where('school_class_id', $filters['school_class_id'])))
            ->get();

        $rows = $marks->map(function (ExamMark $m) {
            $passMarks = (float) ($m->schedule?->pass_marks ?? 0);
            $obtained = (float) ($m->marks_obtained ?? 0);
            $passed = ! $m->is_absent && $obtained >= $passMarks;

            return [
                'admission_no' => $m->student?->admission_no ?? '-',
                'student_name' => $m->student?->name ?? 'Unknown',
                'exam_name' => $m->schedule?->examination?->name ?? '-',
                'subject_name' => $m->schedule?->subject?->name ?? '-',
                'full_marks' => number_format((float) ($m->schedule?->full_marks ?? 0), 2, '.', ''),
                'marks_obtained' => $m->is_absent ? 'AB' : number_format($obtained, 2, '.', ''),
                'grade' => $m->grade ?? '-',
                'result_status' => $m->is_absent ? 'Absent' : ($passed ? 'Pass' : 'Fail'),
            ];
        })->all();

        return [$rows, ['Result Rows' => count($rows)]];
    }

    private function reportExamToppers(array $filters): array
    {
        $marks = ExamMark::query()
            ->with(['student:id,name,admission_no', 'schedule.schoolClass'])
            ->when(! empty($filters['examination_id']), fn ($q) => $q->whereHas('schedule', fn ($sq) => $sq->where('examination_id', $filters['examination_id'])))
            ->when(! empty($filters['school_class_id']), fn ($q) => $q->whereHas('schedule', fn ($sq) => $sq->where('school_class_id', $filters['school_class_id'])))
            ->where('is_absent', false)
            ->get()
            ->groupBy('student_id');

        $ranked = $marks->map(function (Collection $items) {
            $first = $items->first();
            $obtained = round((float) $items->sum('marks_obtained'), 2);
            $full = round((float) $items->sum(fn ($m) => $m->schedule?->full_marks ?? 0), 2);
            $pct = $full > 0 ? round(($obtained / $full) * 100, 2) : 0.0;

            return [
                'admission_no' => $first->student?->admission_no ?? '-',
                'student_name' => $first->student?->name ?? 'Unknown',
                'class_name' => $first->schedule?->schoolClass?->name ?? '-',
                'total_obtained' => number_format($obtained, 2, '.', ''),
                'total_full' => number_format($full, 2, '.', ''),
                'percentage' => $pct,
            ];
        })->sortByDesc('percentage')->values();

        $rows = $ranked->map(fn ($r, $idx) => ['rank' => $idx + 1] + $r)->all();

        return [$rows, ['Ranked Students' => count($rows)]];
    }

    private function reportStaffDirectory(array $filters): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $rows = Staff::query()
            ->with(['department:id,name', 'designation:id,name'])
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['gender']), fn ($q) => $q->where('gender', $filters['gender']))
            ->when($search !== '', fn ($q) => $q->where(fn ($sq) => $sq->where('full_name', 'like', "%{$search}%")->orWhere('employee_id', 'like', "%{$search}%")))
            ->orderBy('full_name')
            ->get()
            ->map(fn (Staff $s) => [
                'employee_id' => $s->employee_id,
                'full_name' => $s->full_name,
                'staff_category' => ucfirst((string) $s->staff_category),
                'department' => $s->department?->name ?? '-',
                'designation' => $s->designation?->name ?? '-',
                'joining_date' => $s->joining_date?->format('Y-m-d') ?? '-',
                'status' => ucfirst((string) $s->status),
            ])
            ->all();

        return [$rows, ['Total Staff' => count($rows)]];
    }

    private function reportStaffLeaves(array $filters): array
    {
        $rows = StaffLeaveApplication::query()
            ->with(['staff:id,employee_id,full_name', 'leaveType:id,name'])
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('start_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('end_date', '<=', $filters['date_to']))
            ->latest()
            ->get()
            ->map(fn (StaffLeaveApplication $l) => [
                'employee_id' => $l->staff?->employee_id ?? '-',
                'staff_name' => $l->staff?->full_name ?? 'Unknown',
                'leave_type' => $l->leaveType?->name ?? '-',
                'start_date' => $l->start_date?->format('Y-m-d') ?? '-',
                'end_date' => $l->end_date?->format('Y-m-d') ?? '-',
                'total_days' => $l->total_days ?? 1,
                'status' => ucfirst((string) $l->status),
            ])
            ->all();

        return [$rows, ['Leave Applications' => count($rows)]];
    }

    private function reportStaffPayroll(array $filters): array
    {
        $records = PayrollRecord::query()
            ->with('staff:id,employee_id,full_name')
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->latest()
            ->get();

        $totalNet = round((float) $records->sum('net_salary'), 2);
        $rows = $records->map(fn (PayrollRecord $p) => [
            'employee_id' => $p->staff?->employee_id ?? '-',
            'staff_name' => $p->staff?->full_name ?? 'Unknown',
            'period' => sprintf('%02d/%d', $p->payroll_month, $p->payroll_year),
            'gross_salary' => number_format((float) $p->gross_salary, 2, '.', ''),
            'total_deductions' => number_format((float) $p->total_deductions, 2, '.', ''),
            'net_salary' => number_format((float) $p->net_salary, 2, '.', ''),
            'status' => ucfirst((string) $p->status),
        ])->all();

        return [$rows, ['Payroll Records' => count($rows), 'Total Net Salary' => number_format($totalNet, 2, '.', '')]];
    }

    private function reportTransportAllocations(array $filters): array
    {
        $rows = StudentTransportAllocation::query()
            ->with(['student:id,name,admission_no', 'route:id,name', 'vehicle:id,name,registration_number', 'pickupStop:id,stop_name'])
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->get()
            ->map(fn (StudentTransportAllocation $a) => [
                'admission_no' => $a->student?->admission_no ?? '-',
                'student_name' => $a->student?->name ?? 'Unknown',
                'route_name' => $a->route?->name ?? '-',
                'vehicle_number' => $a->vehicle?->registration_number ?? $a->vehicle?->name ?? '-',
                'pickup_stop' => $a->pickupStop?->stop_name ?? '-',
                'transport_fee_amount' => number_format((float) $a->transport_fee_amount, 2, '.', ''),
                'status' => ucfirst((string) $a->status),
            ])
            ->all();

        return [$rows, ['Allocations' => count($rows)]];
    }

    private function reportTransportVehiclesExpiry(array $filters): array
    {
        $rows = TransportVehicle::query()
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->get()
            ->map(fn (TransportVehicle $v) => [
                'vehicle_number' => $v->registration_number ?? $v->name,
                'vehicle_type' => ucfirst((string) $v->vehicle_type),
                'seating_capacity' => $v->seating_capacity,
                'insurance_expiry_date' => $v->insurance_expiry_date?->format('Y-m-d') ?? '-',
                'fitness_expiry_date' => $v->fitness_expiry_date?->format('Y-m-d') ?? '-',
                'permit_expiry_date' => $v->permit_expiry_date?->format('Y-m-d') ?? '-',
                'status' => ucfirst((string) $v->status),
            ])
            ->all();

        return [$rows, ['Vehicles' => count($rows)]];
    }

    private function reportLibraryInventory(array $filters): array
    {
        $search = trim((string) ($filters['search'] ?? ''));

        $books = LibraryBook::query()
            ->with(['category:id,name', 'copies:id,book_id,availability_status'])
            ->when($search !== '', fn ($q) => $q->where('title', 'like', "%{$search}%")->orWhere('isbn', 'like', "%{$search}%"))
            ->orderBy('title')
            ->get();

        $rows = $books->map(fn (LibraryBook $b) => [
            'isbn' => $b->isbn ?? '-',
            'title' => $b->title,
            'category' => $b->category?->name ?? '-',
            'total_copies' => $b->copies->count(),
            'available_copies' => $b->copies->where('availability_status', 'available')->count(),
            'issued_copies' => $b->copies->where('availability_status', 'issued')->count(),
        ])->all();

        return [$rows, ['Titles' => count($rows), 'Total Copies' => array_sum(array_column($rows, 'total_copies'))]];
    }

    private function reportLibraryCirculation(array $filters): array
    {
        $rows = LibraryIssue::query()
            ->with(['book:id,title', 'membership:id,membership_number,member_type'])
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->when(! empty($filters['date_from']), fn ($q) => $q->whereDate('issue_date', '>=', $filters['date_from']))
            ->when(! empty($filters['date_to']), fn ($q) => $q->whereDate('issue_date', '<=', $filters['date_to']))
            ->latest('issue_date')
            ->get()
            ->map(fn (LibraryIssue $i) => [
                'issue_number' => $i->issue_number,
                'book_title' => $i->book?->title ?? '-',
                'membership_number' => $i->membership?->membership_number ?? '-',
                'member_type' => ucfirst((string) ($i->membership?->member_type ?? '-')),
                'issue_date' => $i->issue_date?->format('Y-m-d') ?? '-',
                'due_date' => $i->due_date?->format('Y-m-d') ?? '-',
                'status' => ucfirst((string) $i->status),
            ])
            ->all();

        return [$rows, ['Circulation Records' => count($rows)]];
    }

    private function reportLibraryFines(array $filters): array
    {
        $fines = LibraryFine::query()
            ->with(['membership:id,membership_number', 'issue.book:id,title'])
            ->when(! empty($filters['status']), fn ($q) => $q->where('status', $filters['status']))
            ->latest()
            ->get();

        $totalFine = round((float) $fines->sum('fine_amount'), 2);
        $totalPaid = round((float) $fines->sum('paid_amount'), 2);

        $rows = $fines->map(fn (LibraryFine $f) => [
            'membership_number' => $f->membership?->membership_number ?? '-',
            'book_title' => $f->issue?->book?->title ?? '-',
            'fine_amount' => number_format((float) $f->fine_amount, 2, '.', ''),
            'paid_amount' => number_format((float) $f->paid_amount, 2, '.', ''),
            'balance_amount' => number_format((float) $f->balance_amount, 2, '.', ''),
            'status' => ucfirst((string) $f->status),
        ])->all();

        return [$rows, ['Total Fines' => number_format($totalFine, 2, '.', ''), 'Collected' => number_format($totalPaid, 2, '.', '')]];
    }
}
