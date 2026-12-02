<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('teachers', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->string('status', 20)->default('active')->index();
            $table->string('employee_id', 50)->nullable()->unique();
            $table->string('phone', 30)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('qualification', 150)->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('teacher_password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_password_reset_tokens');
        Schema::dropIfExists('teachers');
    }
};

