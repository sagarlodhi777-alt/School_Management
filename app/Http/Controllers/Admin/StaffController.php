<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Accountant;
use App\Models\SalaryComponent;
use App\Models\Staff;
use App\Models\StaffDepartment;
use App\Models\StaffDesignation;
use App\Models\StaffDocument;
use App\Models\Teacher;
use App\Services\StaffService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StaffController extends Controller
{
    public function __construct(
        private readonly StaffService $staffService
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $departmentId = $request->integer('department_id');
        $category = $request->string('staff_category')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $staff = Staff::query()
            ->with(['department:id,name,code', 'designation:id,name,code'])
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('full_name', 'like', "%{$search}%")
                    ->orWhere('employee_id', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            }))
            ->when($departmentId > 0, fn ($q) => $q->where('department_id', $departmentId))
            ->when($category !== '', fn ($q) => $q->where('staff_category', $category))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Staff/Index', [
            'staff' => $staff,
            'departments' => StaffDepartment::withCount('staffMembers')->orderBy('name')->get(),
            'designations' => StaffDesignation::withCount('staffMembers')->orderBy('name')->get(),
            'unlinkedTeachers' => Teacher::whereDoesntHave('staff')->orderBy('name')->get(['id', 'name', 'email', 'employee_id', 'phone']),
            'unlinkedAccountants' => Accountant::whereDoesntHave('staff')->orderBy('name')->get(['id', 'name', 'email', 'employee_id', 'phone']),
            'filters' => [
                'search' => $search,
                'department_id' => $departmentId ?: '',
                'staff_category' => $category,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'employee_id' => ['nullable', 'string', 'max:40', 'unique:staff,employee_id'],
            'teacher_id' => ['nullable', 'exists:teachers,id', 'unique:staff,teacher_id'],
            'accountant_id' => ['nullable', 'exists:accountants,id', 'unique:staff,accountant_id'],
            'department_id' => ['nullable', 'exists:staff_departments,id'],
            'designation_id' => ['nullable', 'exists:staff_designations,id'],
            'staff_category' => ['required', Rule::in(['teaching', 'non_teaching'])],
            'employment_type' => ['required', Rule::in(['full_time', 'part_time', 'contract', 'temporary'])],
            'status' => ['required', Rule::in(['active', 'inactive', 'resigned', 'terminated', 'retired'])],
            'full_name' => ['required', 'string', 'max:150'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'date_of_birth' => ['nullable', 'date'],
            'email' => ['required', 'email', 'max:150', 'unique:staff,email'],
            'mobile_number' => ['required', 'string', 'max:30'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:80'],
            'state' => ['nullable', 'string', 'max:80'],
            'pin_code' => ['nullable', 'string', 'max:20'],
            'joining_date' => ['required', 'date'],
            'qualification' => ['nullable', 'string', 'max:180'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:70'],
            'previous_organization' => ['nullable', 'string', 'max:180'],
            'basic_salary' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if (empty($validated['employee_id'])) {
            $validated['employee_id'] = $this->staffService->generateEmployeeId();
        }

        $staff = Staff::create($validated);

        $this->staffService->logActivity(
            $staff,
            'profile_created',
            "Staff profile created ({$staff->employee_id}).",
            'admin',
            Auth::guard('admin')->id()
        );

        return back()->with('status', "Staff member {$staff->full_name} ({$staff->employee_id}) created.");
    }

    public function show(Staff $staff): Response
    {
        $staff->load([
            'department:id,name,code',
            'designation:id,name,code',
            'teacher:id,name,email',
            'accountant:id,name,email',
            'attendances' => fn ($q) => $q->latest('attendance_date')->take(30),
            'leaveApplications' => fn ($q) => $q->with('leaveType:id,name')->latest()->take(20),
            'salaryStructure.items.component',
            'payrollRecords' => fn ($q) => $q->with('payment')->latest('payroll_year')->latest('payroll_month')->take(24),
            'documents' => fn ($q) => $q->latest(),
            'activityLogs' => fn ($q) => $q->take(20),
        ]);

        return Inertia::render('Admin/Staff/Show', [
            'staff' => $staff,
            'salaryComponents' => SalaryComponent::where('status', 'active')->orderBy('type')->orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'string', 'max:40', Rule::unique('staff', 'employee_id')->ignore($staff->id)],
            'department_id' => ['nullable', 'exists:staff_departments,id'],
            'designation_id' => ['nullable', 'exists:staff_designations,id'],
            'staff_category' => ['required', Rule::in(['teaching', 'non_teaching'])],
            'employment_type' => ['required', Rule::in(['full_time', 'part_time', 'contract', 'temporary'])],
            'status' => ['required', Rule::in(['active', 'inactive', 'resigned', 'terminated', 'retired'])],
            'full_name' => ['required', 'string', 'max:150'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'date_of_birth' => ['nullable', 'date'],
            'email' => ['required', 'email', 'max:150', Rule::unique('staff', 'email')->ignore($staff->id)],
            'mobile_number' => ['required', 'string', 'max:30'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:80'],
            'state' => ['nullable', 'string', 'max:80'],
            'pin_code' => ['nullable', 'string', 'max:20'],
            'joining_date' => ['required', 'date'],
            'qualification' => ['nullable', 'string', 'max:180'],
            'experience_years' => ['nullable', 'integer', 'min:0', 'max:70'],
            'previous_organization' => ['nullable', 'string', 'max:180'],
            'basic_salary' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $staff->update($validated);
        $this->staffService->logActivity($staff, 'profile_updated', 'Staff profile updated.', 'admin', Auth::guard('admin')->id());

        return back()->with('status', 'Staff profile updated successfully.');
    }

    public function destroy(Staff $staff): RedirectResponse
    {
        if ($staff->payrollRecords()->whereIn('status', ['approved', 'paid'])->exists()) {
            return back()->with('error', 'Cannot delete staff with finalized payroll history. Set status to inactive/resigned instead.');
        }

        $staff->delete();

        return back()->with('status', 'Staff record archived.');
    }

    public function uploadDocument(Request $request, Staff $staff): RedirectResponse
    {
        $validated = $request->validate([
            'document_type' => ['required', Rule::in(['identity_proof', 'qualification', 'experience', 'appointment_letter', 'agreement', 'other'])],
            'title' => ['required', 'string', 'max:140'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $file = $request->file('file');
        $path = $file->store("staff-documents/{$staff->id}", 'local');

        StaffDocument::create([
            'staff_id' => $staff->id,
            'document_type' => $validated['document_type'],
            'title' => $validated['title'],
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
            'uploaded_by_admin_id' => Auth::guard('admin')->id(),
        ]);

        return back()->with('status', 'Staff document uploaded securely.');
    }

    public function downloadDocument(StaffDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }

    public function deleteDocument(StaffDocument $document): RedirectResponse
    {
        if (Storage::disk('local')->exists($document->file_path)) {
            Storage::disk('local')->delete($document->file_path);
        }
        $document->delete();

        return back()->with('status', 'Document deleted.');
    }

    public function storeDepartment(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:30', 'unique:staff_departments,code'],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        StaffDepartment::create($validated);

        return back()->with('status', 'Department created.');
    }

    public function destroyDepartment(StaffDepartment $department): RedirectResponse
    {
        if ($department->staffMembers()->exists()) {
            return back()->with('error', 'Cannot delete a department with assigned staff.');
        }
        $department->delete();

        return back()->with('status', 'Department deleted.');
    }

    public function storeDesignation(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:30', 'unique:staff_designations,code'],
            'is_teaching' => ['boolean'],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ]);

        StaffDesignation::create($validated);

        return back()->with('status', 'Designation created.');
    }

    public function destroyDesignation(StaffDesignation $designation): RedirectResponse
    {
        if ($designation->staffMembers()->exists()) {
            return back()->with('error', 'Cannot delete a designation assigned to staff.');
        }
        $designation->delete();

        return back()->with('status', 'Designation deleted.');
    }
}
