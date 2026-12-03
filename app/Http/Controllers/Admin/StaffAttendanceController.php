<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Staff;
use App\Models\StaffAttendance;
use App\Models\StaffDepartment;
use App\Models\StaffLeaveApplication;
use App\Models\StaffLeaveType;
use App\Services\StaffService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StaffAttendanceController extends Controller
{
    public function __construct(
        private readonly StaffService $staffService
    ) {}

    public function index(Request $request): Response
    {
        $date = $request->string('attendance_date')->trim()->value() ?: now()->toDateString();
        $departmentId = $request->integer('department_id');

        $staffMembers = Staff::query()
            ->where('status', 'active')
            ->when($departmentId > 0, fn ($q) => $q->where('department_id', $departmentId))
            ->with(['department:id,name', 'designation:id,name'])
            ->orderBy('full_name')
            ->get();

        $existing = StaffAttendance::query()
            ->whereDate('attendance_date', $date)
            ->get()
            ->keyBy('staff_id');

        return Inertia::render('Admin/Staff/Attendance', [
            'staffMembers' => $staffMembers,
            'existing' => $existing,
            'departments' => StaffDepartment::where('status', 'active')->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'attendance_date' => $date,
                'department_id' => $departmentId ?: '',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'attendance_date' => ['required', 'date'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.staff_id' => ['required', 'exists:staff,id'],
            'records.*.status' => ['required', Rule::in(StaffAttendance::STATUSES)],
            'records.*.check_in_time' => ['nullable', 'string', 'max:10'],
            'records.*.check_out_time' => ['nullable', 'string', 'max:10'],
            'records.*.remarks' => ['nullable', 'string', 'max:300'],
        ]);

        $adminId = Auth::guard('admin')->id();

        foreach ($validated['records'] as $rec) {
            StaffAttendance::updateOrCreate(
                [
                    'staff_id' => $rec['staff_id'],
                    'attendance_date' => $validated['attendance_date'],
                ],
                [
                    'status' => $rec['status'],
                    'check_in_time' => $rec['check_in_time'] ?? null,
                    'check_out_time' => $rec['check_out_time'] ?? null,
                    'remarks' => $rec['remarks'] ?? null,
                    'marked_by_admin_id' => $adminId,
                ]
            );
        }

        return back()->with('status', "Staff attendance saved for {$validated['attendance_date']}.");
    }

    public function leaveIndex(Request $request): Response
    {
        $status = $request->string('status')->trim()->value();
        $departmentId = $request->integer('department_id');

        $applications = StaffLeaveApplication::query()
            ->with(['staff:id,full_name,employee_id,department_id', 'staff.department:id,name', 'leaveType:id,name,is_paid'])
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($departmentId > 0, fn ($q) => $q->whereHas('staff', fn ($sq) => $sq->where('department_id', $departmentId)))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Staff/Leaves', [
            'applications' => $applications,
            'leaveTypes' => StaffLeaveType::orderBy('name')->get(),
            'staffMembers' => Staff::where('status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'employee_id']),
            'departments' => StaffDepartment::where('status', 'active')->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'status' => $status,
                'department_id' => $departmentId ?: '',
            ],
        ]);
    }

    public function storeLeaveType(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'code' => ['required', 'string', 'max:30', 'unique:staff_leave_types,code'],
            'max_days_per_year' => ['required', 'integer', 'min:1', 'max:365'],
            'is_paid' => ['boolean'],
        ]);

        StaffLeaveType::create($validated + ['status' => 'active']);

        return back()->with('status', 'Leave type created.');
    }

    public function applyLeave(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'staff_id' => ['required', 'exists:staff,id'],
            'leave_type_id' => ['required', 'exists:staff_leave_types,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
        ]);

        $staff = Staff::findOrFail($validated['staff_id']);
        $this->staffService->applyLeave($staff, $validated);

        return back()->with('status', 'Staff leave application submitted.');
    }

    public function approveLeave(Request $request, StaffLeaveApplication $application): RedirectResponse
    {
        $validated = $request->validate([
            'reviewer_remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->staffService->approveLeave($application, Auth::guard('admin')->id(), $validated['reviewer_remarks'] ?? null);

        return back()->with('status', 'Leave approved and reflected in staff attendance.');
    }

    public function rejectLeave(Request $request, StaffLeaveApplication $application): RedirectResponse
    {
        $validated = $request->validate([
            'reviewer_remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->staffService->rejectLeave($application, Auth::guard('admin')->id(), $validated['reviewer_remarks'] ?? null);

        return back()->with('status', 'Leave application rejected.');
    }
}
