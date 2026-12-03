<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\StudentTransportAllocation;
use App\Models\TransportDriver;
use App\Models\TransportRoute;
use App\Models\TransportRouteStop;
use App\Models\TransportVehicle;
use App\Models\TransportVehicleMaintenance;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransportService
{
    public function getDashboardStats(): array
    {
        $totalVehicles = TransportVehicle::count();
        $activeVehicles = TransportVehicle::where('status', 'active')->count();
        $inactiveVehicles = TransportVehicle::whereIn('status', ['inactive', 'under_maintenance', 'retired'])->count();
        $totalCapacity = (int) TransportVehicle::where('status', 'active')->sum('seating_capacity');
        $activeAllocationsCount = StudentTransportAllocation::where('status', 'active')->count();

        $monthStart = now()->startOfMonth()->toDateString();

        $monthlyTransportCollection = (float) FeePayment::query()
            ->whereDate('payment_date', '>=', $monthStart)
            ->whereHas('studentFee', fn ($q) => $q->whereNotNull('transport_allocation_id'))
            ->sum('amount');

        $pendingTransportFees = (float) StudentFee::query()
            ->whereNotNull('transport_allocation_id')
            ->selectRaw('COALESCE(SUM(total_amount - discount_amount - paid_amount), 0) as pending')
            ->value('pending');

        return [
            'totalVehicles' => $totalVehicles,
            'activeVehicles' => $activeVehicles,
            'inactiveVehicles' => $inactiveVehicles,
            'totalDrivers' => TransportDriver::count(),
            'activeRoutes' => TransportRoute::where('status', 'active')->count(),
            'totalTransportStudents' => $activeAllocationsCount,
            'availableSeats' => max(0, $totalCapacity - $activeAllocationsCount),
            'monthlyTransportCollection' => round($monthlyTransportCollection, 2),
            'pendingTransportFees' => max(0, round($pendingTransportFees, 2)),
            'upcomingMaintenance' => TransportVehicleMaintenance::whereIn('status', ['scheduled', 'overdue'])->count(),
        ];
    }

    /**
     * Allocate a student to a route/vehicle/stops inside a DB transaction.
     *
     * @throws ValidationException
     */
    public function allocateStudent(array $data): StudentTransportAllocation
    {
        return DB::transaction(function () use ($data) {
            $studentId = (int) $data['student_id'];
            $routeId = (int) $data['route_id'];
            $vehicleId = (int) $data['vehicle_id'];
            $pickupStopId = (int) $data['pickup_stop_id'];
            $dropStopId = (int) $data['drop_stop_id'];

            // 1. Overlapping active allocation check
            $hasActive = StudentTransportAllocation::query()
                ->where('student_id', $studentId)
                ->where('status', 'active')
                ->exists();

            if ($hasActive) {
                throw ValidationException::withMessages([
                    'student_id' => 'This student already has an active transport allocation.',
                ]);
            }

            // 2. Route must be active
            $route = TransportRoute::with('driver')->findOrFail($routeId);
            if ($route->status !== 'active') {
                throw ValidationException::withMessages([
                    'route_id' => 'Selected route is not active.',
                ]);
            }

            // 3. Vehicle must be active (not retired or under maintenance)
            $vehicle = TransportVehicle::findOrFail($vehicleId);
            if ($vehicle->status !== 'active') {
                throw ValidationException::withMessages([
                    'vehicle_id' => "Selected vehicle is currently {$vehicle->status} and cannot accept allocations.",
                ]);
            }

            // 4. Assigned driver eligibility check
            if ($route->driver && ($route->driver->status !== 'active' || ! $route->driver->isLicenseValid())) {
                throw ValidationException::withMessages([
                    'route_id' => 'The driver assigned to this route is inactive or has an expired license.',
                ]);
            }

            // 5. Stops must belong to the selected route
            $pickupStop = TransportRouteStop::where('id', $pickupStopId)->where('route_id', $routeId)->first();
            if (! $pickupStop) {
                throw ValidationException::withMessages([
                    'pickup_stop_id' => 'Pickup stop does not belong to the selected route.',
                ]);
            }

            $dropStop = TransportRouteStop::where('id', $dropStopId)->where('route_id', $routeId)->first();
            if (! $dropStop) {
                throw ValidationException::withMessages([
                    'drop_stop_id' => 'Drop stop does not belong to the selected route.',
                ]);
            }

            // 6. Vehicle capacity check
            $occupied = StudentTransportAllocation::query()
                ->where('vehicle_id', $vehicleId)
                ->where('status', 'active')
                ->count();

            if ($occupied >= (int) $vehicle->seating_capacity) {
                throw ValidationException::withMessages([
                    'vehicle_id' => 'Selected vehicle has reached maximum seating capacity.',
                ]);
            }

            $allocation = StudentTransportAllocation::create([
                'student_id' => $studentId,
                'academic_year_id' => (int) ($data['academic_year_id'] ?: AcademicYear::where('is_current', true)->value('id')),
                'route_id' => $routeId,
                'vehicle_id' => $vehicleId,
                'pickup_stop_id' => $pickupStopId,
                'drop_stop_id' => $dropStopId,
                'transport_fee_amount' => round((float) $data['transport_fee_amount'], 2),
                'billing_frequency' => $data['billing_frequency'] ?? 'monthly',
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'] ?? null,
                'status' => 'active',
                'remarks' => $data['remarks'] ?? null,
            ]);

            try {
                app(\App\Services\NotificationCenterService::class)->dispatchToRecipient('student', $studentId, [
                    'title' => 'Transport Route Assigned',
                    'message' => "You have been allocated to route {$route->name} ({$vehicle->registration_number}).",
                    'category' => 'transport',
                    'priority' => 'normal',
                    'channels' => ['in_app'],
                    'action_url' => '/notifications/inbox',
                ]);
            } catch (\Throwable) {
            }

            return $allocation;
        });
    }

    /**
     * Generate a StudentFee record for a transport allocation while preventing duplicate billing.
     *
     * @throws ValidationException
     */
    public function generateTransportFee(
        StudentTransportAllocation $allocation,
        string $billingPeriod,
        ?string $dueDate = null
    ): StudentFee {
        return DB::transaction(function () use ($allocation, $billingPeriod, $dueDate) {
            $exists = StudentFee::query()
                ->where('transport_allocation_id', $allocation->id)
                ->where('billing_period', $billingPeriod)
                ->exists();

            if ($exists) {
                throw ValidationException::withMessages([
                    'billing_period' => "Transport fee for period '{$billingPeriod}' has already been generated for this allocation.",
                ]);
            }

            $category = FeeCategory::firstOrCreate(
                ['code' => 'TRANSPORT'],
                [
                    'name' => 'Transport Fee',
                    'description' => 'School bus and transportation charges',
                    'status' => 'active',
                ]
            );

            $routeName = $allocation->route?->name ?? 'Transport';

            return StudentFee::create([
                'student_id' => $allocation->student_id,
                'academic_year_id' => $allocation->academic_year_id,
                'fee_category_id' => $category->id,
                'transport_allocation_id' => $allocation->id,
                'title' => "Transport Fee — {$routeName} ({$billingPeriod})",
                'billing_period' => $billingPeriod,
                'total_amount' => round((float) $allocation->transport_fee_amount, 2),
                'discount_amount' => 0,
                'paid_amount' => 0,
                'due_date' => $dueDate,
                'status' => 'pending',
            ]);
        });
    }

    /**
     * Safe transport view for Student / Parent Portal (never exposes private driver docs/notes).
     */
    public function getStudentTransportSummary(Student $student): array
    {
        $allocation = StudentTransportAllocation::query()
            ->where('student_id', $student->id)
            ->where('status', 'active')
            ->with([
                'route:id,name,code,starting_location,destination,driver_id,status',
                'route.driver:id,full_name,contact_number',
                'vehicle:id,registration_number,name,vehicle_type,color',
                'pickupStop:id,stop_name,stop_code,pickup_time',
                'dropStop:id,stop_name,stop_code,drop_time',
            ])
            ->latest()
            ->first();

        $transportFees = StudentFee::query()
            ->where('student_id', $student->id)
            ->whereNotNull('transport_allocation_id')
            ->with(['payments' => fn ($q) => $q->latest('payment_date')])
            ->latest()
            ->get();

        return [
            'allocation' => $allocation,
            'transportFees' => $transportFees,
        ];
    }
}
