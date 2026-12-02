<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('registration_number', 60)->nullable()->unique()->after('admission_no');
            $table->date('admission_date')->nullable()->after('gender');
            $table->string('blood_group', 15)->nullable()->after('admission_date');
            $table->text('address')->nullable()->after('blood_group');
            $table->string('guardian_name', 120)->nullable()->after('address');
            $table->string('guardian_phone', 30)->nullable()->after('guardian_name');
            $table->string('guardian_relation', 50)->nullable()->after('guardian_phone');
            $table->softDeletes();
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->date('joining_date')->nullable()->after('qualification');
            $table->string('specialization', 150)->nullable()->after('joining_date');
            $table->string('gender', 20)->nullable()->after('specialization');
            $table->text('address')->nullable()->after('gender');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn([
                'registration_number',
                'admission_date',
                'blood_group',
                'address',
                'guardian_name',
                'guardian_phone',
                'guardian_relation',
            ]);
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn([
                'joining_date',
                'specialization',
                'gender',
                'address',
            ]);
        });
    }
};

