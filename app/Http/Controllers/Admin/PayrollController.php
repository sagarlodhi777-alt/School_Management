<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PayrollRecord;
use App\Models\SalaryComponent;
use App\Models\SchoolSetting;
use App\Models\Staff;
use App\Models\StaffDepartment;
use App\Models\StaffSalaryStructure;
use App\Models\StaffSalaryStructureItem;
use App\Services\PayrollService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PayrollController extends Controller
{
    public function __construct(
        private readonly PayrollService $payrollService
    ) {}

    public function index(Request $request): Response
    {
        $month = $request->integer('month') ?: (int) now()->month;
        $year = $request->integer('year') ?: (int) now()->year;
        $departmentId = $request->integer('department_id');
        $status = $request->string('status')->trim()->value();

        $payrolls = PayrollRecord::query()
            ->with(['staff:id,full_name,employee_id,department_id,designation_id', 'staff.department:id,name', 'staff.designation:id,name', 'items', 'payment'])
            ->where('payroll_month', $month)
            ->where('payroll_year', $year)
            ->when($departmentId > 0, fn ($q) => $q->whereHas('staff', fn ($sq) => $sq->where('department_id', $departmentId)))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/Payroll/Index', [
            'payrolls' => $payrolls,
            'staffMembers' => Staff::where('status', 'active')->with('department:id,name')->orderBy('full_name')->get(['id', 'full_name', 'employee_id', 'department_id', 'basic_salary']),
            'departments' => StaffDepartment::where('status', 'active')->orderBy('name')->get(['id', 'name']),
            'components' => SalaryComponent::orderBy('type')->orderBy('name')->get(),
            'filters' => [
                'month' => $month,
                'year' => $year,
                'department_id' => $departmentId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function storeComponent(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40', 'unique:salary_components,code'],
            'type' => ['required', Rule::in(['earning', 'deduction'])],
            'calculation_type' => ['required', Rule::in(['fixed', 'percentage_of_basic'])],
            'default_amount' => ['required', 'numeric', 'min:0'],
            'is_statutory' => ['boolean'],
            'requires_manual_verification' => ['boolean'],
        ]);

        SalaryComponent::create($validated + ['status' => 'active']);

        return back()->with('status', 'Salary component created.');
    }

    public function saveSalaryStructure(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate([
            'basic_salary' => ['required', 'numeric', 'min:0'],
            'effective_from' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['array'],
            'items.*.salary_component_id' => ['required', 'exists:salary_components,id'],
            'items.*.amount' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($staff, $validated) {
            $structure = StaffSalaryStructure::updateOrCreate(
                ['staff_id' => $staff->id],
                [
                    'basic_salary' => $validated['basic_salary'],
                    'effective_from' => $validated['effective_from'] ?? now()->toDateString(),
                    'notes' => $validated['notes'] ?? null,
                    'status' => 'active',
                ]
            );

            $staff->update(['basic_salary' => $validated['basic_salary']]);
            $structure->items()->delete();

            foreach ($validated['items'] ?? [] as $item) {
                StaffSalaryStructureItem::create([
                    'salary_structure_id' => $structure->id,
                    'salary_component_id' => $item['salary_component_id'],
                    'amount' => $item['amount'],
                ]);
            }
        });

        return back()->with('status', "Salary structure updated for {$staff->full_name}.");
    }

    public function generate(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'payroll_month' => ['required', 'integer', 'min:1', 'max:12'],
            'payroll_year' => ['required', 'integer', 'min:2020', 'max:2100'],
            'staff_ids' => ['required', 'array', 'min:1'],
            'staff_ids.*' => ['integer', 'exists:staff,id'],
        ]);

        $this->payrollService->generateMonthlyPayroll(
            (int) $validated['payroll_month'],
            (int) $validated['payroll_year'],
            $validated['staff_ids'],
            Auth::guard('admin')->id()
        );

        return back()->with('status', 'Monthly payroll generated successfully.');
    }

    public function approve(PayrollRecord $payroll): RedirectResponse
    {
        $this->payrollService->approvePayroll($payroll, Auth::guard('admin')->id());

        return back()->with('status', 'Payroll approved and ready for payment.');
    }

    public function recordPayment(Request $request, PayrollRecord $payroll): RedirectResponse
    {
        $validated = $request->validate([
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', Rule::in(['cash', 'bank_transfer', 'upi', 'cheque', 'other'])],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->payrollService->recordSalaryPayment($payroll, $validated, Auth::guard('admin')->id(), null);

        return back()->with('status', 'Salary payment recorded and synced to Expenses.');
    }

    public function salarySlip(PayrollRecord $payroll): Response
    {
        $payroll->load([
            'staff.department:id,name',
            'staff.designation:id,name',
            'items',
            'payment',
        ]);

        $settings = SchoolSetting::getAllAsMap();

        return Inertia::render('Admin/Payroll/SalarySlip', [
            'payroll' => $payroll,
            'school' => [
                'name' => $settings['school_name'] ?? 'SchoolOS Academy',
                'address' => $settings['school_address'] ?? '',
                'phone' => $settings['school_phone'] ?? '',
                'email' => $settings['school_email'] ?? '',
            ],
        ]);
    }

    public function exportCsv(Request $request)
    {
        $month = $request->integer('month') ?: (int) now()->month;
        $year = $request->integer('year') ?: (int) now()->year;

        $rows = PayrollRecord::query()
            ->with('staff:id,full_name,employee_id')
            ->where('payroll_month', $month)
            ->where('payroll_year', $year)
            ->get();

        $csv = "Employee ID,Staff Name,Month,Year,Basic Salary,Earnings,Deductions,Gross Salary,Net Salary,Status\n";
        foreach ($rows as $r) {
            $csv .= sprintf(
                "\"%s\",\"%s\",%d,%d,%.2f,%.2f,%.2f,%.2f,%.2f,\"%s\"\n",
                $r->staff?->employee_id ?? '',
                $r->staff?->full_name ?? '',
                $r->payroll_month,
                $r->payroll_year,
                (float) $r->basic_salary,
                (float) $r->total_earnings,
                (float) $r->total_deductions,
                (float) $r->gross_salary,
                (float) $r->net_salary,
                $r->status
            );
        }

        return HttpResponse::make($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"payroll-{$year}-{$month}.csv\"",
        ]);
    }
}
