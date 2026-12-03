<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Models\PayrollRecord;
use App\Models\SchoolSetting;
use App\Services\PayrollService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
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

        $payrolls = PayrollRecord::query()
            ->with(['staff:id,full_name,employee_id,department_id,designation_id', 'staff.department:id,name', 'staff.designation:id,name', 'payment'])
            ->where('payroll_month', $month)
            ->where('payroll_year', $year)
            ->whereIn('status', ['approved', 'paid'])
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Accountant/Payroll', [
            'payrolls' => $payrolls,
            'filters' => ['month' => $month, 'year' => $year],
        ]);
    }

    public function recordPayment(Request $request, PayrollRecord $payroll): RedirectResponse
    {
        $validated = $request->validate([
            'payment_date' => ['required', 'date'],
            'payment_method' => ['required', Rule::in(['cash', 'bank_transfer', 'upi', 'cheque', 'other'])],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->payrollService->recordSalaryPayment($payroll, $validated, null, Auth::guard('accountant')->id());

        return back()->with('status', 'Salary payment recorded and synced to Expenses.');
    }

    public function salarySlip(PayrollRecord $payroll): Response
    {
        $payroll->load(['staff.department:id,name', 'staff.designation:id,name', 'items', 'payment']);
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
}
