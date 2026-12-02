<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\SchoolClass;
use App\Models\SchoolSetting;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase9NotificationsReportsSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_notifications_reports_and_settings_across_panels(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher One', 'email' => 't1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Student One', 'email' => 's1@school.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $year = AcademicYear::create(['name' => '2026-2027', 'start_date' => '2026-04-01', 'end_date' => '2027-03-31', 'is_current' => true, 'status' => 'active']);
        $class10 = SchoolClass::create(['name' => 'Grade 10', 'code' => 'G10', 'numeric_level' => 10, 'status' => 'active']);
        $secA = Section::create(['school_class_id' => $class10->id, 'name' => 'A', 'capacity' => 40, 'status' => 'active']);

        StudentEnrollment::create([
            'student_id' => $student->id,
            'academic_year_id' => $year->id,
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
            'status' => 'enrolled',
        ]);

        // 1. Admin broadcasts notifications
        $this->actingAs($admin, 'admin');
        $this->post('/admin/notifications', [
            'title' => 'School Holiday',
            'message' => 'School closed tomorrow.',
            'category' => 'general',
            'target_audience' => 'all',
        ])->assertRedirect();

        $this->post('/admin/notifications', [
            'title' => 'Grade 10 Exam Notice',
            'message' => 'Bring your ID cards.',
            'category' => 'exam',
            'target_audience' => 'class',
            'school_class_id' => $class10->id,
            'section_id' => $secA->id,
        ])->assertRedirect();

        // 2. Teacher sees only 'all' (1 notification)
        $this->actingAs($teacher, 'teacher');
        $this->get('/teacher/notifications')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Teacher/Notifications')->has('notifications.data', 1));

        // 3. Student sees both 'all' and Grade 10 Section A (2 notifications)
        $this->actingAs($student, 'student');
        $this->get('/student/notifications')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Student/Notifications')->has('notifications.data', 2));

        // 4. Admin Reports & System Settings
        $this->actingAs($admin, 'admin');
        $this->get('/admin/reports')->assertOk();
        $this->get('/admin/settings')->assertOk();

        $this->post('/admin/settings', [
            'school_name' => 'Sunrise International School',
            'school_code' => 'SIS-2026',
            'school_email' => 'info@sunrise.edu',
            'currency_symbol' => '₹',
            'attendance_min_percentage' => 80,
        ])->assertRedirect();

        $this->assertSame('Sunrise International School', SchoolSetting::where('key', 'school_name')->value('value'));
    }
}

