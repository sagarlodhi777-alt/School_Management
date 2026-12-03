<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ParentAccount;
use App\Models\Student;
use App\Models\StudentFee;
use App\Models\StudentTransportAllocation;
use App\Models\Teacher;
use App\Models\TransportDriver;
use App\Models\TransportRoute;
use App\Models\TransportRouteStop;
use App\Models\TransportVehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TransportManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_vehicle_creation_duplicate_registration_and_status_rules(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@t.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/vehicles', [
                'registration_number' => 'KA-01-BUS-01',
                'name' => 'Morning Express',
                'vehicle_type' => 'bus',
                'seating_capacity' => 30,
                'fuel_type' => 'diesel',
                'status' => 'active',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('transport_vehicles', ['registration_number' => 'KA-01-BUS-01']);

        // Duplicate registration rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/vehicles', [
                'registration_number' => 'KA-01-BUS-01',
                'name' => 'Duplicate Bus',
                'vehicle_type' => 'bus',
                'seating_capacity' => 30,
                'fuel_type' => 'diesel',
                'status' => 'active',
            ])
            ->assertSessionHasErrors('registration_number');
    }

    public function test_driver_route_stop_and_allocation_business_rules(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin2@t.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);

        $vehicle = TransportVehicle::create([
            'registration_number' => 'BUS-100',
            'name' => 'Mini Bus',
            'vehicle_type' => 'minibus',
            'seating_capacity' => 1,
            'fuel_type' => 'diesel',
            'status' => 'active',
        ]);
        $retiredVehicle = TransportVehicle::create([
            'registration_number' => 'BUS-OLD',
            'name' => 'Old Bus',
            'vehicle_type' => 'bus',
            'seating_capacity' => 40,
            'fuel_type' => 'diesel',
            'status' => 'retired',
        ]);

        $validDriver = TransportDriver::create([
            'full_name' => 'Ramesh Kumar',
            'contact_number' => '9999999999',
            'license_number' => 'DL-VALID-01',
            'license_expiry_date' => now()->addYear()->toDateString(),
            'experience_years' => 5,
            'status' => 'active',
        ]);
        $expiredDriver = TransportDriver::create([
            'full_name' => 'Expired Driver',
            'contact_number' => '8888888888',
            'license_number' => 'DL-EXP-01',
            'license_expiry_date' => now()->subDay()->toDateString(),
            'experience_years' => 5,
            'status' => 'active',
        ]);

        $route = TransportRoute::create([
            'name' => 'North Route',
            'code' => 'NR-1',
            'starting_location' => 'North Gate',
            'destination' => 'Campus',
            'vehicle_id' => $vehicle->id,
            'driver_id' => $validDriver->id,
            'status' => 'active',
        ]);
        $otherRoute = TransportRoute::create([
            'name' => 'South Route',
            'code' => 'SR-1',
            'starting_location' => 'South Gate',
            'destination' => 'Campus',
            'vehicle_id' => $vehicle->id,
            'driver_id' => $expiredDriver->id,
            'status' => 'active',
        ]);

        $stop1 = TransportRouteStop::create(['route_id' => $route->id, 'stop_name' => 'Stop A', 'stop_code' => 'SA', 'pickup_time' => '07:30', 'drop_time' => '15:30', 'stop_order' => 1]);
        $otherStop = TransportRouteStop::create(['route_id' => $otherRoute->id, 'stop_name' => 'Stop B', 'stop_code' => 'SB', 'pickup_time' => '07:45', 'drop_time' => '15:45', 'stop_order' => 1]);

        $s1 = Student::create(['name' => 'Student 1', 'email' => 's1@t.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-101']);
        $s2 = Student::create(['name' => 'Student 2', 'email' => 's2@t.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-102']);

        // Invalid stop from another route rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s1->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $otherStop->id,
                'drop_stop_id' => $stop1->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('pickup_stop_id');

        // Retired vehicle rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s1->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $retiredVehicle->id,
                'pickup_stop_id' => $stop1->id,
                'drop_stop_id' => $stop1->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('vehicle_id');

        // Expired driver on otherRoute rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s1->id,
                'academic_year_id' => $year->id,
                'route_id' => $otherRoute->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $otherStop->id,
                'drop_stop_id' => $otherStop->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('route_id');

        // Valid allocation succeeds
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s1->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $stop1->id,
                'drop_stop_id' => $stop1->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('student_transport_allocations', ['student_id' => $s1->id, 'status' => 'active']);

        // Duplicate active allocation for s1 rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s1->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $stop1->id,
                'drop_stop_id' => $stop1->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('student_id');

        // Capacity overflow for s2 (vehicle capacity = 1) rejected
        $this->actingAs($admin, 'admin')
            ->post('/admin/transport/allocations', [
                'student_id' => $s2->id,
                'academic_year_id' => $year->id,
                'route_id' => $route->id,
                'vehicle_id' => $vehicle->id,
                'pickup_stop_id' => $stop1->id,
                'drop_stop_id' => $stop1->id,
                'transport_fee_amount' => 120,
                'billing_frequency' => 'monthly',
                'start_date' => now()->toDateString(),
            ])
            ->assertSessionHasErrors('vehicle_id');
    }

    public function test_transport_fee_billing_duplicate_prevention_and_portal_integrations(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin3@t.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $accountant = Accountant::create(['name' => 'Accountant', 'email' => 'acc@t.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher', 'email' => 'teach@t.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'par@t.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherParent = ParentAccount::create(['name' => 'Other Parent', 'email' => 'opar@t.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $vehicle = TransportVehicle::create(['registration_number' => 'BUS-200', 'name' => 'City Bus', 'vehicle_type' => 'bus', 'seating_capacity' => 40, 'fuel_type' => 'diesel', 'status' => 'active']);
        $driver = TransportDriver::create(['full_name' => 'Suresh', 'contact_number' => '9876543210', 'license_number' => 'DL-200', 'license_expiry_date' => now()->addYear()->toDateString(), 'experience_years' => 4, 'status' => 'active']);
        $route = TransportRoute::create(['name' => 'East Line', 'code' => 'EL-1', 'starting_location' => 'East', 'destination' => 'School', 'vehicle_id' => $vehicle->id, 'driver_id' => $driver->id, 'status' => 'active']);
        $stop = TransportRouteStop::create(['route_id' => $route->id, 'stop_name' => 'Central Park', 'stop_code' => 'CP1', 'pickup_time' => '07:15', 'drop_time' => '15:15', 'stop_order' => 1]);
        $student = Student::create(['name' => 'Student X', 'email' => 'sx@t.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'ADM-200']);
        $parent->children()->attach($student->id, ['relation' => 'father', 'is_primary' => true]);

        $allocation = StudentTransportAllocation::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'route_id' => $route->id,
            'vehicle_id' => $vehicle->id,
            'pickup_stop_id' => $stop->id,
            'drop_stop_id' => $stop->id,
            'transport_fee_amount' => 150,
            'billing_frequency' => 'monthly',
            'start_date' => now()->toDateString(),
            'status' => 'active',
        ]);

        // Accountant bills transport fee for 2026-12
        $this->actingAs($accountant, 'accountant')
            ->post("/accountant/transport-fees/{$allocation->id}/generate", [
                'billing_period' => '2026-12',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('student_fees', [
            'student_id' => $student->id,
            'transport_allocation_id' => $allocation->id,
            'billing_period' => '2026-12',
            'total_amount' => 150,
        ]);

        // Duplicate billing for same period blocked
        $this->actingAs($accountant, 'accountant')
            ->post("/accountant/transport-fees/{$allocation->id}/generate", [
                'billing_period' => '2026-12',
            ])
            ->assertSessionHasErrors('billing_period');

        // Parent Portal integration shows child's transport
        $this->actingAs($parent, 'parent')
            ->get('/parent/transport')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Parent/Transport')
                ->where('allocation.id', $allocation->id)
                ->has('transportFees', 1)
            );

        // Cross-parent ID manipulation blocked
        $this->actingAs($otherParent, 'parent')
            ->get("/parent/transport?student_id={$student->id}")
            ->assertForbidden();

        // Student Panel integration shows own transport
        $this->actingAs($student, 'student')
            ->get('/student/transport')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Student/Transport')
                ->where('allocation.id', $allocation->id)
            );

        // Unauthorized roles cannot access admin transport routes
        $this->actingAs($teacher, 'teacher')->get('/admin/transport')->assertRedirect('/admin/login');
        $this->actingAs($student, 'student')->get('/admin/transport')->assertRedirect('/admin/login');
        $this->actingAs($parent, 'parent')->get('/admin/transport')->assertRedirect('/admin/login');
        $this->actingAs($accountant, 'accountant')->get('/admin/transport')->assertRedirect('/admin/login');
    }
}
