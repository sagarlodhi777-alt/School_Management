<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\StudentTransportAllocation;
use App\Models\TransportDriver;
use App\Models\TransportFeeConfiguration;
use App\Models\TransportRoute;
use App\Models\TransportVehicle;
use App\Models\TransportVehicleMaintenance;
use App\Services\TransportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response as HttpResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TransportAllocationController extends Controller
{
    public function __construct(
        private readonly TransportService $transportService
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $routeId = $request->integer('route_id');
        $status = $request->string('status')->trim()->value();

        $allocations = StudentTransportAllocation::query()
            ->with([
                'student:id,name,admission_no,guardian_name,guardian_phone',
                'student.currentEnrollment.schoolClass:id,name',
                'student.currentEnrollment.section:id,name',
                'academicYear:id,name',
                'route:id,name,code',
                'vehicle:id,name,registration_number,seating_capacity',
                'pickupStop:id,stop_name,pickup_time',
                'dropStop:id,stop_name,drop_time',
            ])
            ->when($search !== '', fn ($q) => $q->whereHas('student', fn ($sq) => $sq
                ->where('name', 'like', "%{$search}%")
                ->orWhere('admission_no', 'like', "%{$search}%")))
            ->when($routeId > 0, fn ($q) => $q->where('route_id', $routeId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Transport/Allocations', [
            'allocations' => $allocations,
            'students' => Student::where('status', 'active')->orderBy('name')->get(['id', 'name', 'admission_no']),
            'academicYears' => AcademicYear::orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'routes' => TransportRoute::with('stops:id,route_id,stop_name,stop_code,pickup_time,drop_time')
                ->where('status', 'active')
                ->orderBy('name')
                ->get(['id', 'name', 'code', 'vehicle_id']),
            'vehicles' => TransportVehicle::where('status', 'active')
                ->withCount('activeAllocations')
                ->orderBy('name')
                ->get(['id', 'name', 'registration_number', 'seating_capacity']),
            'feeConfigs' => TransportFeeConfiguration::with(['route:id,name', 'stop:id,stop_name'])
                ->where('status', 'active')
                ->get(),
            'filters' => [
                'search' => $search,
                'route_id' => $routeId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'academic_year_id' => ['nullable', 'integer', 'exists:academic_years,id'],
            'route_id' => ['required', 'integer', 'exists:transport_routes,id'],
            'vehicle_id' => ['required', 'integer', 'exists:transport_vehicles,id'],
            'pickup_stop_id' => ['required', 'integer', 'exists:transport_route_stops,id'],
            'drop_stop_id' => ['required', 'integer', 'exists:transport_route_stops,id'],
            'transport_fee_amount' => ['required', 'numeric', 'min:0'],
            'billing_frequency' => ['required', Rule::in(['monthly', 'term', 'annual', 'one_time'])],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $this->transportService->allocateStudent($validated);

        return back()->with('status', 'Student allocated to transport successfully.');
    }

    public function deactivate(StudentTransportAllocation $allocation): RedirectResponse
    {
        $allocation->update([
            'status' => 'inactive',
            'end_date' => $allocation->end_date ?? now()->toDateString(),
        ]);

        return back()->with('status', 'Transport allocation deactivated.');
    }

    public function generateFee(Request $request, StudentTransportAllocation $allocation): RedirectResponse
    {
        $validated = $request->validate([
            'billing_period' => ['required', 'string', 'max:40'],
            'due_date' => ['nullable', 'date'],
        ]);

        $this->transportService->generateTransportFee(
            $allocation,
            $validated['billing_period'],
            $validated['due_date'] ?? null
        );

        return back()->with('status', 'Transport fee generated for billing period.');
    }

    public function storeFeeConfig(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'route_id' => ['nullable', 'exists:transport_routes,id'],
            'stop_id' => ['nullable', 'exists:transport_route_stops,id'],
            'name' => ['required', 'string', 'max:140'],
            'amount' => ['required', 'numeric', 'min:0'],
            'frequency' => ['required', Rule::in(['monthly', 'term', 'annual', 'one_time'])],
        ]);

        TransportFeeConfiguration::create($validated + ['status' => 'active']);

        return back()->with('status', 'Transport fee configuration saved.');
    }

    public function reports(Request $request): Response
    {
        $routeId = $request->integer('route_id');
        $vehicleId = $request->integer('vehicle_id');
        $status = $request->string('status')->trim()->value();

        $allocations = StudentTransportAllocation::query()
            ->with([
                'student:id,name,admission_no',
                'student.currentEnrollment.schoolClass:id,name',
                'student.currentEnrollment.section:id,name',
                'route:id,name,code',
                'vehicle:id,name,registration_number',
                'pickupStop:id,stop_name',
                'dropStop:id,stop_name',
            ])
            ->when($routeId > 0, fn ($q) => $q->where('route_id', $routeId))
            ->when($vehicleId > 0, fn ($q) => $q->where('vehicle_id', $vehicleId))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->get();

        $transportFees = StudentFee::query()
            ->whereNotNull('transport_allocation_id')
            ->with(['student:id,name,admission_no', 'transportAllocation.route:id,name'])
            ->latest()
            ->take(50)
            ->get();

        $maintenances = TransportVehicleMaintenance::query()
            ->with('vehicle:id,name,registration_number')
            ->latest('maintenance_date')
            ->take(30)
            ->get();

        $expiringVehicles = TransportVehicle::query()
            ->where(function ($q) {
                $cutoff = now()->addDays(30)->toDateString();
                $q->whereDate('insurance_expiry_date', '<=', $cutoff)
                    ->orWhereDate('fitness_expiry_date', '<=', $cutoff)
                    ->orWhereDate('permit_expiry_date', '<=', $cutoff)
                    ->orWhereDate('pollution_expiry_date', '<=', $cutoff);
            })
            ->get();

        return Inertia::render('Admin/Transport/Reports', [
            'allocations' => $allocations,
            'transportFees' => $transportFees,
            'maintenances' => $maintenances,
            'expiringVehicles' => $expiringVehicles,
            'routes' => TransportRoute::orderBy('name')->get(['id', 'name', 'code']),
            'vehicles' => TransportVehicle::orderBy('name')->get(['id', 'name', 'registration_number']),
            'drivers' => TransportDriver::orderBy('full_name')->get(['id', 'full_name', 'license_number', 'license_expiry_date', 'status']),
            'classes' => SchoolClass::orderBy('numeric_level')->get(['id', 'name']),
            'filters' => [
                'route_id' => $routeId ?: '',
                'vehicle_id' => $vehicleId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function exportCsv()
    {
        $rows = StudentTransportAllocation::query()
            ->with(['student:id,name,admission_no', 'route:id,name,code', 'vehicle:id,registration_number', 'pickupStop:id,stop_name', 'dropStop:id,stop_name'])
            ->latest()
            ->get();

        $csv = "Student,Admission No,Route,Vehicle,Pickup Stop,Drop Stop,Fee Amount,Frequency,Status\n";
        foreach ($rows as $row) {
            $csv .= sprintf(
                "\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%.2f,\"%s\",\"%s\"\n",
                $row->student?->name ?? '',
                $row->student?->admission_no ?? '',
                $row->route?->name ?? '',
                $row->vehicle?->registration_number ?? '',
                $row->pickupStop?->stop_name ?? '',
                $row->dropStop?->stop_name ?? '',
                (float) $row->transport_fee_amount,
                $row->billing_frequency,
                $row->status
            );
        }

        return HttpResponse::make($csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="transport-allocations-report.csv"',
        ]);
    }
}
