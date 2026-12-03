<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StudentTransportAllocation;
use App\Models\TransportDriver;
use App\Models\TransportRoute;
use App\Models\TransportVehicle;
use App\Models\TransportVehicleMaintenance;
use App\Services\TransportService;
use Inertia\Inertia;
use Inertia\Response;

class TransportDashboardController extends Controller
{
    public function __construct(
        private readonly TransportService $transportService
    ) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Transport/Dashboard', [
            'stats' => $this->transportService->getDashboardStats(),
            'recentAllocations' => StudentTransportAllocation::query()
                ->with(['student:id,name,admission_no', 'route:id,name,code', 'vehicle:id,registration_number', 'pickupStop:id,stop_name'])
                ->latest()
                ->take(5)
                ->get(),
            'recentVehicles' => TransportVehicle::query()
                ->withCount('activeAllocations')
                ->latest()
                ->take(5)
                ->get(),
            'upcomingMaintenance' => TransportVehicleMaintenance::query()
                ->with('vehicle:id,name,registration_number')
                ->whereIn('status', ['scheduled', 'overdue'])
                ->orderBy('maintenance_date')
                ->take(5)
                ->get(),
            'routesOverview' => TransportRoute::query()
                ->with(['vehicle:id,registration_number,seating_capacity', 'driver:id,full_name'])
                ->withCount(['stops', 'allocations' => fn ($q) => $q->where('status', 'active')])
                ->latest()
                ->take(6)
                ->get(),
            'driversOverview' => TransportDriver::query()
                ->latest()
                ->take(5)
                ->get(['id', 'full_name', 'contact_number', 'license_number', 'license_expiry_date', 'status']),
        ]);
    }
}
