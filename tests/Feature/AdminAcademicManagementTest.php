<?php

namespace Tests\Feature;

use App\Models\AcademicSession;
use App\Models\AcademicYear;
use App\Models\Admin;
use App\Models\ClassSubject;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\Subject;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminAcademicManagementTest extends TestCase
{
    use RefreshDatabase;

    private Admin $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = Admin::create([
            'name' => 'Test Admin',
            'email' => 'admin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);
    }

    public function test_non_admin_cannot_access_academic_routes(): void
    {
        $this->get('/admin/academic/years')->assertRedirect('/admin/login');
        $this->get('/admin/academic/classes')->assertRedirect('/admin/login');

        $student = Student::create([
            'name' => 'Student User',
            'email' => 'student@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->actingAs($student, 'student')
            ->get('/admin/academic/years')
            ->assertRedirect('/admin/login');
    }

    public function test_admin_can_crud_academic_years_and_only_one_is_current(): void
    {
        $this->actingAs($this->admin, 'admin');

        $this->post('/admin/academic/years', [
            'name' => '2025-2026',
            'start_date' => '2025-04-01',
            'end_date' => '2026-03-31',
            'is_current' => true,
            'status' => 'active',
        ])->assertRedirect();

        $firstYear = AcademicYear::where('name', '2025-2026')->firstOrFail();
        $this->assertTrue($firstYear->is_current);

        $this->post('/admin/academic/years', [
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ])->assertRedirect();

        $firstYear->refresh();
        $secondYear = AcademicYear::where('name', '2026-2027')->firstOrFail();

        $this->assertFalse($firstYear->is_current);
        $this->assertTrue($secondYear->is_current);

        // Cannot delete current academic year
        $this->delete("/admin/academic/years/{$secondYear->id}")
            ->assertSessionHas('error');
        $this->assertDatabaseHas('academic_years', ['id' => $secondYear->id, 'deleted_at' => null]);

        // Can delete non-current academic year
        $this->delete("/admin/academic/years/{$firstYear->id}")
            ->assertSessionHas('status');
        $this->assertSoftDeleted('academic_years', ['id' => $firstYear->id]);
    }

    public function test_admin_can_crud_academic_sessions_linked_to_year(): void
    {
        $this->actingAs($this->admin, 'admin');

        $year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $this->post('/admin/academic/sessions', [
            'academic_year_id' => $year->id,
            'name' => 'Term 1',
            'start_date' => '2026-04-01',
            'end_date' => '2026-09-30',
            'is_current' => true,
            'status' => 'active',
        ])->assertRedirect();

        $session = AcademicSession::firstOrFail();
        $this->assertSame($year->id, $session->academicYear->id);

        $this->put("/admin/academic/sessions/{$session->id}", [
            'academic_year_id' => $year->id,
            'name' => 'Term 1 Updated',
            'start_date' => '2026-04-01',
            'end_date' => '2026-09-30',
            'is_current' => true,
            'status' => 'active',
        ])->assertRedirect();

        $this->assertDatabaseHas('academic_sessions', ['id' => $session->id, 'name' => 'Term 1 Updated']);
    }

    public function test_admin_can_crud_classes_sections_subjects_and_class_subject_mapping(): void
    {
        $this->actingAs($this->admin, 'admin');

        $year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        // Create Class
        $this->post('/admin/academic/classes', [
            'name' => 'Grade 10',
            'code' => 'G10',
            'numeric_level' => 10,
            'status' => 'active',
        ])->assertRedirect();

        $class = SchoolClass::where('code', 'G10')->firstOrFail();

        // Create Section
        $this->post('/admin/academic/sections', [
            'school_class_id' => $class->id,
            'name' => 'A',
            'capacity' => 45,
            'room_number' => 'Room 201',
            'status' => 'active',
        ])->assertRedirect();

        $section = Section::firstOrFail();
        $this->assertSame($class->id, $section->schoolClass->id);

        // Duplicate section name in same class rejected
        $this->post('/admin/academic/sections', [
            'school_class_id' => $class->id,
            'name' => 'A',
            'capacity' => 40,
            'status' => 'active',
        ])->assertSessionHasErrors('name');

        // Create Subject
        $this->post('/admin/academic/subjects', [
            'name' => 'Mathematics',
            'code' => 'MATH10',
            'type' => 'theory',
            'status' => 'active',
        ])->assertRedirect();

        $subject = Subject::where('code', 'MATH10')->firstOrFail();

        // Map Subject to Class for Academic Year
        $this->post('/admin/academic/class-subjects', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'is_compulsory' => true,
            'weekly_periods' => 6,
            'full_marks' => 100,
            'pass_marks' => 35,
            'status' => 'active',
        ])->assertRedirect();

        $mapping = ClassSubject::firstOrFail();
        $this->assertSame(6, $mapping->weekly_periods);
        $this->assertTrue($class->subjects->contains($subject));

        // Duplicate mapping rejected
        $this->post('/admin/academic/class-subjects', [
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'is_compulsory' => true,
            'weekly_periods' => 5,
            'full_marks' => 100,
            'pass_marks' => 33,
            'status' => 'active',
        ])->assertSessionHasErrors('subject_id');

        // Pass marks > full marks rejected
        $this->put("/admin/academic/class-subjects/{$mapping->id}", [
            'academic_year_id' => $year->id,
            'school_class_id' => $class->id,
            'subject_id' => $subject->id,
            'is_compulsory' => true,
            'weekly_periods' => 6,
            'full_marks' => 100,
            'pass_marks' => 120,
            'status' => 'active',
        ])->assertSessionHasErrors('pass_marks');

        // Verify all Inertia pages render cleanly
        $this->get('/admin/academic/years')->assertOk();
        $this->get('/admin/academic/sessions')->assertOk();
        $this->get('/admin/academic/classes')->assertOk();
        $this->get('/admin/academic/sections')->assertOk();
        $this->get('/admin/academic/subjects')->assertOk();
        $this->get('/admin/academic/class-subjects')->assertOk();
    }
}

