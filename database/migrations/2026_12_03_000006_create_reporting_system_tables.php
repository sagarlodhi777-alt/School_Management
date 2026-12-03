<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('generated_reports', function (Blueprint $table) {
            $table->id();
            $table->string('report_key', 80);
            $table->string('report_name', 160);
            $table->string('category', 40);
            $table->string('format', 20)->default('screen'); // screen, pdf, xlsx, csv
            $table->string('orientation', 20)->default('portrait'); // portrait, landscape
            $table->string('generated_by_type', 30);
            $table->unsignedBigInteger('generated_by_id');
            $table->json('applied_filters')->nullable();
            $table->json('selected_columns')->nullable();
            $table->unsignedInteger('row_count')->default(0);
            $table->string('status', 20)->default('completed'); // pending, completed, failed, expired
            $table->string('disk', 30)->default('local');
            $table->string('file_path')->nullable();
            $table->string('file_name')->nullable();
            $table->unsignedBigInteger('file_size')->default(0);
            $table->unsignedInteger('download_count')->default(0);
            $table->timestamp('last_downloaded_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['category', 'created_at']);
            $table->index(['generated_by_type', 'generated_by_id']);
            $table->index(['status', 'expires_at']);
        });

        Schema::create('scheduled_reports', function (Blueprint $table) {
            $table->id();
            $table->string('report_key', 80);
            $table->string('report_name', 160);
            $table->string('category', 40);
            $table->string('format', 20)->default('pdf'); // pdf, xlsx, csv
            $table->string('frequency', 30)->default('monthly'); // daily, weekly, monthly, academic_year
            $table->json('filters')->nullable();
            $table->string('recipient_type', 30)->default('admin'); // admin, accountant, teacher
            $table->json('recipient_ids')->nullable();
            $table->string('status', 20)->default('active'); // active, paused
            $table->timestamp('next_run_at')->nullable();
            $table->timestamp('last_run_at')->nullable();
            $table->string('last_status', 20)->nullable();
            $table->text('last_error')->nullable();
            $table->string('dedupe_key', 120)->nullable()->unique();
            $table->unsignedBigInteger('created_by_admin_id')->nullable();
            $table->timestamps();

            $table->index(['status', 'next_run_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scheduled_reports');
        Schema::dropIfExists('generated_reports');
    }
};
