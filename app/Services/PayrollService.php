<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\PayrollRecord;
use App\Models\PayrollRecordItem;
use App\Models\SalaryPayment;
use App\Models\Staff;
use App\Models\StaffLeaveApplication;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PayrollService
{
    public function __construct(
        private readonly StaffService $staffService
    ) {}

    /**
     * Convert decimal currency string/number to integer cents for exact arithmetic.
     */
    public function toCents(string|int|float $amount): int
    {
        $str = number_format((float) $amount, 2, '.', '');
        [$whole, $frac] = explode('.', $str);

        return ((int) $whole * 100) + (int) $frac;
    }

    public function fromCents(int $cents): string
    {
        $sign = $cents < 0 ? '-' : '';
        $abs = abs($cents);

        return sprintf('%s%d.%02d', $sign, intdiv($abs, 100), $abs % 100);
    }

    /**
     * Generate draft payroll records for selected staff inside a DB transaction.
     *
     * @throws ValidationException
     */
    public function generateMonthlyPayroll(int $month, int $year, array $staffIds, ?int $adminId = null): Collection
    {
        return DB::transaction(function () use ($month, $year, $staffIds, $adminId) {
            $generated = collect();
            $periodStart = Carbon::createFromDate($year, $month, 1)->startOfDay();
            $periodEnd = $periodStart->copy()->endOfMonth()->endOfDay();

            foreach ($staffIds as $staffId) {
                $staff = Staff::with(['salaryStructure.items.component'])->findOrFail($staffId);

                $exists = PayrollRecord::query()
                    ->where('staff_id', $staff->id)
                    ->where('payroll_month', $month)
                    ->where('payroll_year', $year)
                    ->where('status', '!=', 'cancelled')
                    ->exists();

                if ($exists) {
                    throw ValidationException::withMessages([
                        'staff_ids' => "Payroll for {$staff->full_name} ({$month}/{$year}) already exists.",
                    ]);
                }

                $structure = $staff->salaryStructure;
                $basicCents = $this->toCents($structure?->basic_salary ?? $staff->basic_salary);
                $earningsCents = 0;
                $deductionsCents = 0;
                $requiresVerification = false;
                $items = [];

                if ($structure) {
                    foreach ($structure->items as $item) {
                        $comp = $item->component;
                        if (! $comp || $comp->status !== 'active') {
                            continue;
                        }

                        $itemCents = $comp->calculation_type === 'percentage_of_basic'
                            ? (int) round(($basicCents * $this->toCents($item->amount)) / 10000)
                            : $this->toCents($item->amount);

                        if ($comp->requires_manual_verification || $comp->is_statutory) {
                            $requiresVerification = true;
                        }

                        if ($comp->type === 'earning') {
                            $earningsCents += $itemCents;
                        } else {
                            $deductionsCents += $itemCents;
                        }

                        $items[] = [
                            'component_name' => $comp->name,
                            'component_type' => $comp->type,
                            'amount' => $this->fromCents($itemCents),
                        ];
                    }
                }

                // Calculate approved unpaid leave days within this month
                $unpaidLeaveDays = $this->countApprovedUnpaidLeaveDays($staff->id, $periodStart, $periodEnd);
                $unpaidDeductionCents = 0;
                if ($unpaidLeaveDays > 0 && $basicCents > 0) {
                    $unpaidDeductionCents = (int) round(($basicCents * $unpaidLeaveDays) / 30);
                    $deductionsCents += $unpaidDeductionCents;
                    $items[] = [
                        'component_name' => "Unpaid Leave Deduction ({$unpaidLeaveDays}d)",
                        'component_type' => 'deduction',
                        'amount' => $this->fromCents($unpaidDeductionCents),
                    ];
                }

                $grossCents = $basicCents + $earningsCents;
                $netCents = max(0, $grossCents - $deductionsCents);

                $record = PayrollRecord::create([
                    'staff_id' => $staff->id,
                    'payroll_month' => $month,
                    'payroll_year' => $year,
                    'basic_salary' => $this->fromCents($basicCents),
                    'total_earnings' => $this->fromCents($earningsCents),
                    'total_deductions' => $this->fromCents($deductionsCents),
                    'unpaid_leave_days' => $unpaidLeaveDays,
                    'unpaid_leave_deduction' => $this->fromCents($unpaidDeductionCents),
                    'gross_salary' => $this->fromCents($grossCents),
                    'net_salary' => $this->fromCents($netCents),
                    'status' => 'draft',
                    'requires_manual_verification' => $requiresVerification,
                    'generated_by_admin_id' => $adminId,
                ]);

                foreach ($items as $line) {
                    PayrollRecordItem::create($line + ['payroll_record_id' => $record->id]);
                }

                $this->staffService->logActivity(
                    $staff,
                    'payroll_generated',
                    "Generated draft payroll for {$month}/{$year} (Net: {$this->fromCents($netCents)}).",
                    'admin',
                    $adminId
                );

                $generated->push($record);
            }

            return $generated;
        });
    }

    private function countApprovedUnpaidLeaveDays(int $staffId, Carbon $periodStart, Carbon $periodEnd): int
    {
        $applications = StaffLeaveApplication::query()
            ->where('staff_id', $staffId)
            ->where('status', 'approved')
            ->whereHas('leaveType', fn ($q) => $q->where('is_paid', false))
            ->whereDate('start_date', '<=', $periodEnd->toDateString())
            ->whereDate('end_date', '>=', $periodStart->toDateString())
            ->get();

        $days = 0;
        foreach ($applications as $app) {
            $overlapStart = $app->start_date->greaterThan($periodStart) ? $app->start_date : $periodStart;
            $overlapEnd = $app->end_date->lessThan($periodEnd) ? $app->end_date : $periodEnd;
            $days += count(CarbonPeriod::create($overlapStart, $overlapEnd)->toArray());
        }

        return $days;
    }

    /**
     * Approve a draft/pending payroll record. Prevents re-modifying paid records.
     *
     * @throws ValidationException
     */
    public function approvePayroll(PayrollRecord $record, int $adminId): PayrollRecord
    {
        if (! in_array($record->status, ['draft', 'pending_approval'], true)) {
            throw ValidationException::withMessages([
                'status' => 'Only draft or pending approval payroll records can be approved.',
            ]);
        }

        $record->update([
            'status' => 'approved',
            'approved_by_admin_id' => $adminId,
            'approved_at' => now(),
        ]);

        $this->staffService->logActivity(
            $record->staff,
            'payroll_approved',
            "Approved payroll for {$record->payroll_month}/{$record->payroll_year}.",
            'admin',
            $adminId
        );

        return $record;
    }

    /**
     * Record salary payment for an approved payroll record and integrate with Expense ledger.
     *
     * @throws ValidationException
     */
    public function recordSalaryPayment(
        PayrollRecord $record,
        array $data,
        ?int $adminId = null,
        ?int $accountantId = null
    ): SalaryPayment {
        return DB::transaction(function () use ($record, $data, $adminId, $accountantId) {
            if ($record->status !== 'approved') {
                throw ValidationException::withMessages([
                    'payroll_record_id' => 'Salary payment can only be recorded for approved payroll.',
                ]);
            }

            if ($record->payment()->exists()) {
                throw ValidationException::withMessages([
                    'payroll_record_id' => 'Payment has already been recorded for this payroll period.',
                ]);
            }

            $category = ExpenseCategory::firstOrCreate(
                ['name' => 'Staff Salaries'],
                ['description' => 'Monthly staff payroll disbursements', 'status' => 'active']
            );

            $expense = Expense::create([
                'expense_category_id' => $category->id,
                'title' => "Salary — {$record->staff->full_name} ({$record->payroll_month}/{$record->payroll_year})",
                'amount' => $record->net_salary,
                'expense_date' => $data['payment_date'],
                'payment_method' => $data['payment_method'],
                'reference_no' => $data['transaction_reference'] ?? null,
                'description' => $data['remarks'] ?? 'Payroll salary payment',
                'recorded_by_accountant_id' => $accountantId,
            ]);

            $payment = SalaryPayment::create([
                'payroll_record_id' => $record->id,
                'staff_id' => $record->staff_id,
                'expense_id' => $expense->id,
                'amount' => $record->net_salary,
                'payment_date' => $data['payment_date'],
                'payment_method' => $data['payment_method'],
                'transaction_reference' => $data['transaction_reference'] ?? null,
                'remarks' => $data['remarks'] ?? null,
                'status' => 'paid',
                'recorded_by_admin_id' => $adminId,
                'recorded_by_accountant_id' => $accountantId,
            ]);

            $record->update(['status' => 'paid']);

            $this->staffService->logActivity(
                $record->staff,
                'salary_paid',
                "Salary paid ({$record->net_salary}) for {$record->payroll_month}/{$record->payroll_year}.",
                $accountantId ? 'accountant' : 'admin',
                $accountantId ?? $adminId
            );

            try {
                $recipientType = $record->staff?->teacher_id ? 'teacher' : ($record->staff?->accountant_id ? 'accountant' : null);
                $recipientId = $record->staff?->teacher_id ?? $record->staff?->accountant_id;
                if ($recipientType && $recipientId) {
                    app(\App\Services\NotificationCenterService::class)->dispatchToRecipient($recipientType, (int) $recipientId, [
                        'title' => 'Salary Credited',
                        'message' => "Your salary of {$record->net_salary} for {$record->payroll_month}/{$record->payroll_year} has been paid.",
                        'category' => 'payroll',
                        'priority' => 'normal',
                        'channels' => ['in_app'],
                        'action_url' => '/notifications/inbox',
                        'sender_type' => $accountantId ? 'accountant' : 'admin',
                        'sender_id' => $accountantId ?? $adminId,
                    ]);
                }
            } catch (\Throwable) {
            }

            return $payment;
        });
    }
}
