<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('periods', function (Blueprint $table) {
            $table->foreignId('school_class_id')
                ->nullable()
                ->after('id')
                ->constrained('school_classes')
                ->cascadeOnDelete();

            $table->dropUnique('periods_name_unique');
            $table->unique(['school_class_id', 'name'], 'periods_class_name_unique');
        });
    }

    public function down(): void
    {
        Schema::table('periods', function (Blueprint $table) {
            $table->dropUnique('periods_class_name_unique');
            $table->unique('name', 'periods_name_unique');
            $table->dropConstrainedForeignId('school_class_id');
        });
    }
};

