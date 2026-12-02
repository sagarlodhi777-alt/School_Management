<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_fees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('fee_structure_id')->nullable()->constrained('fee_structures')->nullOnDelete();
            $table->foreignId('fee_category_id')->constrained('fee_categories')->cascadeOnDelete();
            $table->string('title', 160);
            $table->decimal('total_amount', 10, 2);
            $table->decimal('discount_amount', 10, 2)->default(0);
            $table->decimal('paid_amount', 10, 2)->default(0);
            $table->date('due_date')->nullable();
            $table->string('status', 20)->default('pending')->index();
            $table->string('remarks', 255)->nullable();
            $table->timestamps();

            $table->index(['student_id', 'academic_year_id']);
        });

        Schema::create('fee_discounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_fee_id')->constrained('student_fees')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('title', 150);
            $table->string('discount_type', 20)->default('fixed');
            $table->decimal('value', 10, 2);
            $table->decimal('amount', 10, 2);
            $table->string('reason', 255)->nullable();
            $table->string('applied_by_type', 30)->nullable();
            $table->unsignedBigInteger('applied_by_id')->nullable();
            $table->timestamps();
        });

        Schema::create('fee_payments', function (Blueprint $table) {
            $table->id();
            $table->string('receipt_number', 60)->unique();
            $table->foreignId('student_fee_id')->constrained('student_fees')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->decimal('amount', 10, 2);
            $table->date('payment_date')->index();
            $table->string('payment_method', 30)->default('cash');
            $table->string('reference_no', 100)->nullable();
            $table->string('remarks', 255)->nullable();
            $table->foreignId('collected_by_accountant_id')->nullable()->constrained('accountants')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fee_payments');
        Schema::dropIfExists('fee_discounts');
        Schema::dropIfExists('student_fees');
    }
};

