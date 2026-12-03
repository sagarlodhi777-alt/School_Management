<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\PayrollRecord;
use App\Models\SchoolSetting;
use App\Models\StaffLeaveType;
use App\Services\StaffService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class StaffPortalController extends Controller
{
    public function __construct(
        private readonly StaffService $staffService
    ) {}

    public function index(): Response
    {
        $teacher = Auth::guard('teacher')->user();
        $staff = $teacher->staff()->with([
            'department:id,name',
            'designation:id,name',
            'attendances' => fn ($q) => $q->latest('attendance_date')->take(30),
            'leaveApplications' => fn ($q) => $q->with('leaveType:id,name')->latest()->take(20),
            'payrollRecords' => fn ($q) => $q->whereIn('status', ['approved', 'paid'])->with('payment')->latest('payroll_year')->latest('payroll_month')->take(12),
        ])->first();

        return Inertia::render('Teacher/StaffPortal', [
            'staff' => $staff,
            'leaveTypes' => StaffLeaveType::where('status', 'active')->orderBy('name')->get(),
        ]);
    }

    public function applyLeave(Request $request): RedirectResponse
    {
        $teacher = Auth::guard('teacher')->user();
        $staff = $teacher->staff;
        abort_if(! $staff, 403, 'No staff HR profile linked to your teacher account.');

        $validated = $request->validate([
            'leave_type_id' => ['required', 'exists:staff_leave_types,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $this->staffService->applyLeave($staff, $validated);

        return back()->with('status', 'Leave application submitted.');
    }

    public function salarySlip(PayrollRecord $payroll): Response
    {
        $teacher = Auth::guard('teacher')->user();
        $staff = $teacher->staff;
        abort_if(! $staff || (int) $payroll->staff_id !== (int) $staff->id, 403, 'You can only access your own salary slips.');
        abort_unless(in_array($payroll->status, ['approved', 'paid'], true), 403, 'Salary slip is not finalized.');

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
