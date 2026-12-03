<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transport_vehicles', function (Blueprint $table) {
            $table->id();
            $table->string('registration_number', 50)->unique();
            $table->string('name', 120);
            $table->string('vehicle_type', 30)->default('bus'); // bus, van, minibus, car, other
            $table->string('manufacturer', 100)->nullable();
            $table->string('model', 100)->nullable();
            $table->unsignedSmallInteger('manufacturing_year')->nullable();
            $table->unsignedInteger('seating_capacity');
            $table->string('fuel_type', 30)->default('diesel'); // diesel, petrol, cng, electric, hybrid
            $table->string('color', 40)->nullable();
            $table->date('insurance_expiry_date')->nullable();
            $table->date('fitness_expiry_date')->nullable();
            $table->date('permit_expiry_date')->nullable();
            $table->date('pollution_expiry_date')->nullable();
            $table->date('purchase_date')->nullable();
            $table->string('status', 30)->default('active')->index(); // active, inactive, under_maintenance, retired
            $table->string('image_path')->nullable();
            $table->text('remarks')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('transport_drivers', function (Blueprint $table) {
            $table->id();
            $table->string('full_name', 120);
            $table->string('photo_path')->nullable();
            $table->string('contact_number', 30);
            $table->string('email', 150)->nullable();
            $table->string('address', 500)->nullable();
            $table->date('date_of_birth')->nullable();
            $table->string('license_number', 60)->unique();
            $table->date('license_expiry_date');
            $table->date('joining_date')->nullable();
            $table->string('emergency_contact', 60)->nullable();
            $table->unsignedSmallInteger('experience_years')->default(0);
            $table->string('status', 30)->default('active')->index(); // active, inactive, on_leave, terminated
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('transport_driver_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('driver_id')->constrained('transport_drivers')->cascadeOnDelete();
            $table->string('document_type', 40)->default('driving_license'); // driving_license, identity_document, other
            $table->string('title', 120);
            $table->string('file_path');
            $table->string('original_name');
            $table->string('mime_type', 100)->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->timestamps();
        });

        Schema::create('transport_routes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 40)->unique();
            $table->string('starting_location', 160);
            $table->string('destination', 160);
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('estimated_duration_minutes')->nullable();
            $table->foreignId('vehicle_id')->nullable()->constrained('transport_vehicles')->nullOnDelete();
            $table->foreignId('driver_id')->nullable()->constrained('transport_drivers')->nullOnDelete();
            $table->string('status', 30)->default('active')->index(); // active, inactive, suspended
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('transport_route_stops', function (Blueprint $table) {
            $table->id();
            $table->foreignId('route_id')->constrained('transport_routes')->cascadeOnDelete();
            $table->string('stop_name', 120);
            $table->string('stop_code', 40);
            $table->string('location_description', 255)->nullable();
            $table->string('pickup_time', 10);
            $table->string('drop_time', 10);
            $table->unsignedInteger('stop_order')->default(1);
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->unique(['route_id', 'stop_code']);
            $table->index(['route_id', 'stop_order']);
        });

        Schema::create('transport_fee_configurations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('route_id')->nullable()->constrained('transport_routes')->nullOnDelete();
            $table->foreignId('stop_id')->nullable()->constrained('transport_route_stops')->nullOnDelete();
            $table->foreignId('fee_category_id')->nullable()->constrained('fee_categories')->nullOnDelete();
            $table->string('name', 140);
            $table->decimal('amount', 10, 2);
            $table->string('frequency', 20)->default('monthly'); // monthly, term, annual, one_time
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('student_transport_allocations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('route_id')->constrained('transport_routes');
            $table->foreignId('vehicle_id')->constrained('transport_vehicles');
            $table->foreignId('pickup_stop_id')->constrained('transport_route_stops');
            $table->foreignId('drop_stop_id')->constrained('transport_route_stops');
            $table->decimal('transport_fee_amount', 10, 2)->default(0);
            $table->string('billing_frequency', 20)->default('monthly'); // monthly, term, annual, one_time
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->string('status', 20)->default('active')->index(); // active, inactive, completed
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->index(['student_id', 'status']);
            $table->index(['vehicle_id', 'status']);
            $table->index(['route_id', 'status']);
        });

        Schema::create('transport_vehicle_maintenances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_id')->constrained('transport_vehicles')->cascadeOnDelete();
            $table->date('maintenance_date');
            $table->string('service_type', 120);
            $table->string('service_provider', 150)->nullable();
            $table->decimal('cost', 10, 2)->default(0);
            $table->date('next_service_date')->nullable();
            $table->string('status', 20)->default('scheduled')->index(); // scheduled, completed, overdue
            $table->text('remarks')->nullable();
            $table->string('attachment_path')->nullable();
            $table->string('attachment_name')->nullable();
            $table->timestamps();
        });

        Schema::table('student_fees', function (Blueprint $table) {
            $table->foreignId('transport_allocation_id')
                ->nullable()
                ->after('fee_category_id')
                ->constrained('student_transport_allocations')
                ->nullOnDelete();
            $table->string('billing_period', 40)->nullable()->after('title');

            $table->unique(['transport_allocation_id', 'billing_period'], 'student_fees_transport_period_unique');
        });
    }

    public function down(): void
    {
        Schema::table('student_fees', function (Blueprint $table) {
            $table->dropUnique('student_fees_transport_period_unique');
            $table->dropConstrainedForeignId('transport_allocation_id');
            $table->dropColumn('billing_period');
        });

        Schema::dropIfExists('transport_vehicle_maintenances');
        Schema::dropIfExists('student_transport_allocations');
        Schema::dropIfExists('transport_fee_configurations');
        Schema::dropIfExists('transport_route_stops');
        Schema::dropIfExists('transport_routes');
        Schema::dropIfExists('transport_driver_documents');
        Schema::dropIfExists('transport_drivers');
        Schema::dropIfExists('transport_vehicles');
    }
};
