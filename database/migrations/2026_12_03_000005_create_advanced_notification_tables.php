<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_notifications', function (Blueprint $table) {
            $table->string('priority', 20)->default('normal')->after('category');
            $table->foreignId('department_id')->nullable()->after('section_id')->constrained('staff_departments')->nullOnDelete();
            $table->timestamp('expires_at')->nullable()->after('published_at');
            $table->string('attachment_path')->nullable()->after('status');
            $table->string('attachment_name')->nullable()->after('attachment_path');
        });

        Schema::create('user_notifications', function (Blueprint $table) {
            $table->id();
            $table->string('recipient_type', 30); // admin, teacher, student, parent, accountant
            $table->unsignedBigInteger('recipient_id');
            $table->string('title', 180);
            $table->text('message');
            $table->string('category', 30)->default('general')->index();
            $table->string('priority', 20)->default('normal')->index(); // low, normal, high, critical
            $table->string('related_module', 60)->nullable();
            $table->unsignedBigInteger('related_id')->nullable();
            $table->string('action_url', 255)->nullable();
            $table->boolean('is_read')->default(false)->index();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['recipient_type', 'recipient_id', 'is_read'], 'user_notif_recipient_read_idx');
        });

        Schema::create('notification_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name', 140);
            $table->string('code', 60)->unique();
            $table->string('channel', 20)->default('in_app')->index(); // in_app, email, sms, whatsapp
            $table->string('recipient_type', 30)->default('all'); // all, admin, teacher, student, parent, accountant
            $table->string('subject', 200)->nullable();
            $table->text('body');
            $table->json('variables')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
        });

        Schema::create('notification_preferences', function (Blueprint $table) {
            $table->id();
            $table->string('user_type', 30);
            $table->unsignedBigInteger('user_id');
            $table->string('category', 30);
            $table->boolean('in_app_enabled')->default(true);
            $table->boolean('email_enabled')->default(false);
            $table->boolean('sms_enabled')->default(false);
            $table->boolean('whatsapp_enabled')->default(false);
            $table->timestamps();

            $table->unique(['user_type', 'user_id', 'category'], 'notif_pref_user_cat_unique');
        });

        Schema::create('notification_provider_settings', function (Blueprint $table) {
            $table->id();
            $table->string('channel', 20)->unique(); // email, sms, whatsapp
            $table->string('provider_name', 60)->default('unconfigured');
            $table->boolean('is_enabled')->default(false);
            $table->text('config')->nullable(); // encrypted JSON
            $table->timestamps();
        });

        Schema::create('notification_delivery_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_notification_id')->nullable()->constrained('user_notifications')->nullOnDelete();
            $table->string('recipient_type', 30);
            $table->unsignedBigInteger('recipient_id');
            $table->string('recipient_contact', 150)->nullable();
            $table->string('channel', 20)->index(); // in_app, email, sms, whatsapp
            $table->string('provider', 60)->nullable();
            $table->string('subject', 200)->nullable();
            $table->string('status', 20)->default('queued')->index(); // draft, scheduled, queued, processing, sent, delivered, failed, cancelled
            $table->string('provider_reference_id', 120)->nullable();
            $table->text('failure_reason')->nullable();
            $table->unsignedSmallInteger('retry_count')->default(0);
            $table->timestamp('queued_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('failed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('scheduled_notifications', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->text('message');
            $table->string('category', 30)->default('general');
            $table->string('priority', 20)->default('normal');
            $table->string('channel', 20)->default('in_app');
            $table->string('target_audience', 30)->default('all');
            $table->timestamp('scheduled_for')->index();
            $table->string('timezone', 60)->default('UTC');
            $table->string('status', 20)->default('scheduled')->index(); // scheduled, executed, paused, cancelled, failed
            $table->timestamp('executed_at')->nullable();
            $table->string('dedupe_key', 120)->nullable()->unique();
            $table->foreignId('created_by_admin_id')->nullable()->constrained('admins')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scheduled_notifications');
        Schema::dropIfExists('notification_delivery_logs');
        Schema::dropIfExists('notification_provider_settings');
        Schema::dropIfExists('notification_preferences');
        Schema::dropIfExists('notification_templates');
        Schema::dropIfExists('user_notifications');

        Schema::table('school_notifications', function (Blueprint $table) {
            $table->dropConstrainedForeignId('department_id');
            $table->dropColumn(['priority', 'expires_at', 'attachment_path', 'attachment_name']);
        });
    }
};
