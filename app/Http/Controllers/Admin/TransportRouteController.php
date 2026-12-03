<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TransportDriver;
use App\Models\TransportRoute;
use App\Models\TransportRouteStop;
use App\Models\TransportVehicle;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TransportRouteController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $routes = TransportRoute::query()
            ->with([
                'vehicle:id,name,registration_number,seating_capacity,status',
                'driver:id,full_name,contact_number,license_expiry_date,status',
                'stops',
            ])
            ->withCount(['allocations' => fn ($q) => $q->where('status', 'active')])
            ->when($search !== '', fn ($q) => $q->where(function ($sq) use ($search) {
                $sq->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('starting_location', 'like', "%{$search}%")
                    ->orWhere('destination', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Transport/Routes', [
            'routes' => $routes,
            'vehicles' => TransportVehicle::where('status', '!=', 'retired')->orderBy('name')->get(['id', 'name', 'registration_number', 'seating_capacity', 'status']),
            'drivers' => TransportDriver::where('status', 'active')->orderBy('full_name')->get(['id', 'full_name', 'license_expiry_date', 'status']),
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40', 'unique:transport_routes,code'],
            'starting_location' => ['required', 'string', 'max:160'],
            'destination' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:1000'],
            'estimated_duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
            'vehicle_id' => ['nullable', 'exists:transport_vehicles,id'],
            'driver_id' => ['nullable', 'exists:transport_drivers,id'],
            'status' => ['required', Rule::in(['active', 'inactive', 'suspended'])],
        ]);

        TransportRoute::create($validated);

        return back()->with('status', 'Route created successfully.');
    }

    public function update(Request $request, TransportRoute $route): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'code' => ['required', 'string', 'max:40', Rule::unique('transport_routes', 'code')->ignore($route->id)],
            'starting_location' => ['required', 'string', 'max:160'],
            'destination' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:1000'],
            'estimated_duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
            'vehicle_id' => ['nullable', 'exists:transport_vehicles,id'],
            'driver_id' => ['nullable', 'exists:transport_drivers,id'],
            'status' => ['required', Rule::in(['active', 'inactive', 'suspended'])],
        ]);

        $route->update($validated);

        return back()->with('status', 'Route updated successfully.');
    }

    public function destroy(TransportRoute $route): RedirectResponse
    {
        if ($route->allocations()->where('status', 'active')->exists()) {
            return back()->with('error', 'Cannot delete a route with active student allocations.');
        }

        $route->delete();

        return back()->with('status', 'Route deleted successfully.');
    }

    public function storeStop(Request $request, TransportRoute $route): RedirectResponse
    {
        $validated = $request->validate([
            'stop_name' => ['required', 'string', 'max:120'],
            'stop_code' => [
                'required',
                'string',
                'max:40',
                Rule::unique('transport_route_stops', 'stop_code')->where('route_id', $route->id),
            ],
            'location_description' => ['nullable', 'string', 'max:255'],
            'pickup_time' => ['required', 'string', 'max:10'],
            'drop_time' => ['required', 'string', 'max:10'],
            'stop_order' => ['required', 'integer', 'min:1', 'max:200'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $route->stops()->create($validated);

        return back()->with('status', 'Route stop added successfully.');
    }

    public function updateStop(Request $request, TransportRouteStop $stop): RedirectResponse
    {
        $validated = $request->validate([
            'stop_name' => ['required', 'string', 'max:120'],
            'stop_code' => [
                'required',
                'string',
                'max:40',
                Rule::unique('transport_route_stops', 'stop_code')
                    ->where('route_id', $stop->route_id)
                    ->ignore($stop->id),
            ],
            'location_description' => ['nullable', 'string', 'max:255'],
            'pickup_time' => ['required', 'string', 'max:10'],
            'drop_time' => ['required', 'string', 'max:10'],
            'stop_order' => ['required', 'integer', 'min:1', 'max:200'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $stop->update($validated);

        return back()->with('status', 'Route stop updated.');
    }

    public function destroyStop(TransportRouteStop $stop): RedirectResponse
    {
        if ($stop->pickupAllocations()->where('status', 'active')->exists()
            || $stop->dropAllocations()->where('status', 'active')->exists()) {
            return back()->with('error', 'Cannot delete a stop used by active student allocations.');
        }

        $stop->delete();

        return back()->with('status', 'Route stop removed.');
    }
}
