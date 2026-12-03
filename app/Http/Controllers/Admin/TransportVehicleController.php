<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TransportVehicle;
use App\Models\TransportVehicleMaintenance;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TransportVehicleController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $vehicles = TransportVehicle::query()
            ->withCount('activeAllocations')
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('registration_number', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('manufacturer', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $maintenances = TransportVehicleMaintenance::query()
            ->with('vehicle:id,name,registration_number')
            ->latest('maintenance_date')
            ->take(20)
            ->get();

        return Inertia::render('Admin/Transport/Vehicles', [
            'vehicles' => $vehicles,
            'maintenances' => $maintenances,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'registration_number' => ['required', 'string', 'max:50', 'unique:transport_vehicles,registration_number'],
            'name' => ['required', 'string', 'max:120'],
            'vehicle_type' => ['required', Rule::in(['bus', 'van', 'minibus', 'car', 'other'])],
            'manufacturer' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'manufacturing_year' => ['nullable', 'integer', 'min:1980', 'max:2100'],
            'seating_capacity' => ['required', 'integer', 'min:1', 'max:120'],
            'fuel_type' => ['required', Rule::in(['diesel', 'petrol', 'cng', 'electric', 'hybrid'])],
            'color' => ['nullable', 'string', 'max:40'],
            'insurance_expiry_date' => ['nullable', 'date'],
            'fitness_expiry_date' => ['nullable', 'date'],
            'permit_expiry_date' => ['nullable', 'date'],
            'pollution_expiry_date' => ['nullable', 'date'],
            'purchase_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['active', 'inactive', 'under_maintenance', 'retired'])],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        TransportVehicle::create($validated);

        return back()->with('status', 'Vehicle added successfully.');
    }

    public function update(Request $request, TransportVehicle $vehicle): RedirectResponse
    {
        $validated = $request->validate([
            'registration_number' => ['required', 'string', 'max:50', Rule::unique('transport_vehicles', 'registration_number')->ignore($vehicle->id)],
            'name' => ['required', 'string', 'max:120'],
            'vehicle_type' => ['required', Rule::in(['bus', 'van', 'minibus', 'car', 'other'])],
            'manufacturer' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'manufacturing_year' => ['nullable', 'integer', 'min:1980', 'max:2100'],
            'seating_capacity' => ['required', 'integer', 'min:1', 'max:120'],
            'fuel_type' => ['required', Rule::in(['diesel', 'petrol', 'cng', 'electric', 'hybrid'])],
            'color' => ['nullable', 'string', 'max:40'],
            'insurance_expiry_date' => ['nullable', 'date'],
            'fitness_expiry_date' => ['nullable', 'date'],
            'permit_expiry_date' => ['nullable', 'date'],
            'pollution_expiry_date' => ['nullable', 'date'],
            'purchase_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['active', 'inactive', 'under_maintenance', 'retired'])],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        if ((int) $validated['seating_capacity'] < $vehicle->activeAllocations()->count()) {
            return back()->with('error', 'Seating capacity cannot be less than current active student allocations.');
        }

        $vehicle->update($validated);

        return back()->with('status', 'Vehicle updated successfully.');
    }

    public function destroy(TransportVehicle $vehicle): RedirectResponse
    {
        if ($vehicle->activeAllocations()->exists()) {
            return back()->with('error', 'Cannot delete a vehicle with active student allocations.');
        }

        $vehicle->delete();

        return back()->with('status', 'Vehicle deleted successfully.');
    }

    public function storeMaintenance(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'vehicle_id' => ['required', 'exists:transport_vehicles,id'],
            'maintenance_date' => ['required', 'date'],
            'service_type' => ['required', 'string', 'max:120'],
            'service_provider' => ['nullable', 'string', 'max:150'],
            'cost' => ['required', 'numeric', 'min:0'],
            'next_service_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['scheduled', 'completed', 'overdue'])],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        TransportVehicleMaintenance::create($validated);

        return back()->with('status', 'Maintenance record saved.');
    }

    public function updateMaintenance(Request $request, TransportVehicleMaintenance $maintenance): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['scheduled', 'completed', 'overdue'])],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ]);

        // Do not auto-mark vehicle as available; admin explicitly manages vehicle status.
        $maintenance->update($validated);

        return back()->with('status', 'Maintenance record updated.');
    }
}
