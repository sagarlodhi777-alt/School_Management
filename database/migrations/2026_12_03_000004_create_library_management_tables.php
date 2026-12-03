<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('library_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('code', 40)->unique();
            $table->foreignId('parent_id')->nullable()->constrained('library_categories')->nullOnDelete();
            $table->text('description')->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
        });

        Schema::create('library_authors', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('country', 80)->nullable();
            $table->text('biography')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('library_publishers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('contact_person', 120)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('address', 400)->nullable();
            $table->string('website', 200)->nullable();
            $table->timestamps();
        });

        Schema::create('library_books', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('isbn', 30)->nullable()->unique();
            $table->string('book_code', 40)->unique();
            $table->foreignId('author_id')->nullable()->constrained('library_authors')->nullOnDelete();
            $table->foreignId('publisher_id')->nullable()->constrained('library_publishers')->nullOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('library_categories')->nullOnDelete();
            $table->string('edition', 60)->nullable();
            $table->unsignedSmallInteger('publication_year')->nullable();
            $table->string('language', 60)->default('English');
            $table->text('description')->nullable();
            $table->string('cover_image_path')->nullable();
            $table->string('shelf_number', 40)->nullable();
            $table->string('rack_number', 40)->nullable();
            $table->string('status', 20)->default('active')->index();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('library_book_copies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained('library_books')->cascadeOnDelete();
            $table->string('accession_number', 50)->unique();
            $table->string('barcode', 60)->unique();
            $table->string('qr_code', 100)->unique();
            $table->string('shelf_location', 80)->nullable();
            $table->date('purchase_date')->nullable();
            $table->decimal('purchase_price', 10, 2)->default(0);
            $table->string('condition', 30)->default('good')->index(); // new, good, damaged, under_repair, lost
            $table->string('availability_status', 30)->default('available')->index(); // available, issued, reserved, lost, damaged, under_repair
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('library_memberships', function (Blueprint $table) {
            $table->id();
            $table->string('membership_number', 40)->unique();
            $table->string('member_type', 20)->index(); // student, staff
            $table->foreignId('student_id')->nullable()->unique()->constrained('students')->cascadeOnDelete();
            $table->foreignId('staff_id')->nullable()->unique()->constrained('staff')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->unique()->constrained('teachers')->cascadeOnDelete();
            $table->date('start_date');
            $table->date('expiry_date')->nullable();
            $table->string('status', 20)->default('active')->index(); // active, suspended, expired
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('library_settings', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('max_books_student')->default(3);
            $table->unsignedSmallInteger('max_books_staff')->default(5);
            $table->unsignedSmallInteger('student_borrow_days')->default(14);
            $table->unsignedSmallInteger('staff_borrow_days')->default(30);
            $table->decimal('fine_per_day', 8, 2)->default(1.00);
            $table->unsignedSmallInteger('grace_period_days')->default(0);
            $table->decimal('max_fine_limit', 10, 2)->default(50.00);
            $table->unsignedSmallInteger('reservation_expiry_days')->default(3);
            $table->string('opening_time', 10)->default('08:00');
            $table->string('closing_time', 10)->default('17:00');
            $table->timestamps();
        });

        Schema::create('library_issues', function (Blueprint $table) {
            $table->id();
            $table->string('issue_number', 40)->unique();
            $table->foreignId('copy_id')->constrained('library_book_copies');
            $table->foreignId('book_id')->constrained('library_books');
            $table->foreignId('membership_id')->constrained('library_memberships');
            $table->date('issue_date');
            $table->date('due_date');
            $table->date('return_date')->nullable();
            $table->decimal('daily_fine_rate', 8, 2)->default(1.00);
            $table->unsignedSmallInteger('grace_days')->default(0);
            $table->decimal('max_fine_limit', 10, 2)->default(50.00);
            $table->string('status', 20)->default('issued')->index(); // issued, returned, overdue, lost
            $table->string('return_condition', 30)->nullable();
            $table->foreignId('issued_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('returned_to_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamps();

            $table->index(['membership_id', 'status']);
            $table->index(['copy_id', 'status']);
        });

        Schema::create('library_fines', function (Blueprint $table) {
            $table->id();
            $table->foreignId('issue_id')->nullable()->constrained('library_issues')->nullOnDelete();
            $table->foreignId('membership_id')->constrained('library_memberships')->cascadeOnDelete();
            $table->string('fine_type', 30)->default('late_return'); // late_return, lost_book, damaged_book, other
            $table->decimal('fine_amount', 10, 2);
            $table->decimal('paid_amount', 10, 2)->default(0);
            $table->decimal('waived_amount', 10, 2)->default(0);
            $table->date('fine_date');
            $table->string('status', 20)->default('pending')->index(); // pending, partially_paid, paid, waived
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('library_fine_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fine_id')->constrained('library_fines')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->date('payment_date');
            $table->string('payment_method', 30)->default('cash');
            $table->string('transaction_reference', 120)->nullable();
            $table->foreignId('recorded_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->foreignId('recorded_by_accountant_id')->nullable()->constrained('accountants')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('library_reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('book_id')->constrained('library_books')->cascadeOnDelete();
            $table->foreignId('membership_id')->constrained('library_memberships')->cascadeOnDelete();
            $table->foreignId('copy_id')->nullable()->constrained('library_book_copies')->nullOnDelete();
            $table->date('reservation_date');
            $table->date('expiry_date');
            $table->string('status', 20)->default('pending')->index(); // pending, available, fulfilled, cancelled, expired
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('library_condition_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('copy_id')->constrained('library_book_copies')->cascadeOnDelete();
            $table->foreignId('membership_id')->nullable()->constrained('library_memberships')->nullOnDelete();
            $table->string('previous_condition', 30);
            $table->string('new_condition', 30);
            $table->text('description');
            $table->decimal('replacement_cost', 10, 2)->default(0);
            $table->string('resolution_status', 30)->default('reported'); // reported, under_repair, restored, written_off
            $table->date('reported_at');
            $table->date('resolved_at')->nullable();
            $table->timestamps();
        });

        Schema::create('library_activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('action', 80);
            $table->text('description');
            $table->string('actor_type', 40)->nullable();
            $table->unsignedBigInteger('actor_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('library_activity_logs');
        Schema::dropIfExists('library_condition_logs');
        Schema::dropIfExists('library_reservations');
        Schema::dropIfExists('library_fine_payments');
        Schema::dropIfExists('library_fines');
        Schema::dropIfExists('library_issues');
        Schema::dropIfExists('library_settings');
        Schema::dropIfExists('library_memberships');
        Schema::dropIfExists('library_book_copies');
        Schema::dropIfExists('library_books');
        Schema::dropIfExists('library_publishers');
        Schema::dropIfExists('library_authors');
        Schema::dropIfExists('library_categories');
    }
};
