<?php

namespace Tests\Feature;

use App\Models\Accountant;
use App\Models\Admin;
use App\Models\LibraryBook;
use App\Models\LibraryBookCopy;
use App\Models\LibraryFine;
use App\Models\LibraryIssue;
use App\Models\LibraryMembership;
use App\Models\LibrarySetting;
use App\Models\ParentAccount;
use App\Models\Student;
use App\Models\Teacher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LibraryManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_copies_duplicate_accession_and_issue_return_fine_workflow(): void
    {
        $admin = Admin::create(['name' => 'Admin', 'email' => 'admin@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $accountant = Accountant::create(['name' => 'Accountant', 'email' => 'acc@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $student = Student::create(['name' => 'Alice', 'email' => 'alice@lib.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'LIB-S1']);
        $otherStudent = Student::create(['name' => 'Bob', 'email' => 'bob@lib.edu', 'password' => 'Secret@123', 'status' => 'active', 'admission_no' => 'LIB-S2']);

        LibrarySetting::current()->update([
            'max_books_student' => 1,
            'student_borrow_days' => 7,
            'fine_per_day' => 2.50,
            'grace_period_days' => 1,
            'max_fine_limit' => 20.00,
        ]);

        $this->actingAs($admin, 'admin')->post('/admin/library/categories', ['name' => 'Science', 'code' => 'SCI'])->assertRedirect();
        $this->actingAs($admin, 'admin')->post('/admin/library/authors', ['name' => 'Isaac Newton'])->assertRedirect();
        $this->actingAs($admin, 'admin')->post('/admin/library/publishers', ['name' => 'Oxford Press'])->assertRedirect();

        $this->actingAs($admin, 'admin')->post('/admin/library/books', [
            'title' => 'Principia Mathematica',
            'book_code' => 'BK-101',
            'isbn' => '978-0-123456-47-2',
            'language' => 'English',
            'initial_copies' => 1,
        ])->assertRedirect();

        $book = LibraryBook::firstOrFail();
        $copy1 = LibraryBookCopy::firstOrFail();
        $this->assertNotEmpty($copy1->barcode);
        $this->assertNotEmpty($copy1->qr_code);

        // Add second copy with explicit accession number, then test duplicate prevention
        $this->actingAs($admin, 'admin')->post("/admin/library/books/{$book->id}/copies", [
            'accession_number' => 'ACC-CUSTOM-1',
            'condition' => 'good',
        ])->assertRedirect();

        $this->actingAs($admin, 'admin')->post("/admin/library/books/{$book->id}/copies", [
            'accession_number' => 'ACC-CUSTOM-1',
            'condition' => 'good',
        ])->assertSessionHasErrors('accession_number');

        $copy2 = LibraryBookCopy::where('accession_number', 'ACC-CUSTOM-1')->firstOrFail();

        // Activate memberships
        $this->actingAs($admin, 'admin')->post('/admin/library/members', [
            'member_type' => 'student',
            'student_id' => $student->id,
            'start_date' => now()->toDateString(),
        ])->assertRedirect();

        $m1 = LibraryMembership::where('student_id', $student->id)->firstOrFail();
        $m2 = LibraryMembership::create([
            'membership_number' => 'LIB-2026-9999',
            'member_type' => 'student',
            'student_id' => $otherStudent->id,
            'start_date' => now()->toDateString(),
            'status' => 'active',
        ]);

        // Issue copy1 to m1 12 days ago (due 5 days ago -> 5 - 1 grace = 4 billable days * 2.50 = 10.00 fine)
        $issueDate = now()->subDays(12)->toDateString();
        $this->actingAs($admin, 'admin')->post('/admin/library/issues', [
            'membership_id' => $m1->id,
            'copy_id' => $copy1->id,
            'issue_date' => $issueDate,
        ])->assertRedirect();

        $this->assertSame('issued', $copy1->fresh()->availability_status);

        // Duplicate active issue of same copy rejected
        $this->actingAs($admin, 'admin')->post('/admin/library/issues', [
            'membership_id' => $m2->id,
            'copy_id' => $copy1->id,
        ])->assertSessionHasErrors('copy_id');

        // Borrowing limit (max 1) for m1 rejected on copy2
        $this->actingAs($admin, 'admin')->post('/admin/library/issues', [
            'membership_id' => $m1->id,
            'copy_id' => $copy2->id,
        ])->assertSessionHasErrors('membership_id');

        // Return copy1 as damaged -> fine = 10.00, copy stays damaged (NOT available)
        $issue = LibraryIssue::firstOrFail();
        $this->actingAs($admin, 'admin')->post("/admin/library/issues/{$issue->id}/return", [
            'return_date' => now()->toDateString(),
            'condition' => 'damaged',
            'remarks' => 'Cover torn',
        ])->assertRedirect();

        $this->assertSame('damaged', $copy1->fresh()->availability_status);
        $fine = LibraryFine::firstOrFail();
        $this->assertEquals(10.00, (float) $fine->fine_amount);

        // Accountant records partial payment of 6.00, Admin waives remaining 4.00
        $this->actingAs($accountant, 'accountant')->post("/accountant/library-fines/{$fine->id}/pay", [
            'amount' => 6.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
        ])->assertRedirect();

        $this->assertSame('partially_paid', $fine->fresh()->status);

        $this->actingAs($admin, 'admin')->post("/admin/library/fines/{$fine->id}/waive", [
            'waived_amount' => 4.00,
            'notes' => 'Remaining waived by librarian',
        ])->assertRedirect();

        $this->assertEquals(0.0, (float) $fine->fresh()->outstanding_amount);
    }

    public function test_reservations_parent_privacy_and_role_access(): void
    {
        $student = Student::create(['name' => 'Stu', 'email' => 's@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $otherStudent = Student::create(['name' => 'Other', 'email' => 'o@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $parent = ParentAccount::create(['name' => 'Parent', 'email' => 'p@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);
        $teacher = Teacher::create(['name' => 'Teacher', 'email' => 't@lib.edu', 'password' => 'Secret@123', 'status' => 'active']);

        $parent->children()->attach($student->id, ['relation' => 'mother', 'is_primary' => true]);

        $book = LibraryBook::create(['title' => 'Clean Code', 'book_code' => 'BK-CC', 'language' => 'English', 'status' => 'active']);
        $m = LibraryMembership::create(['membership_number' => 'LIB-S100', 'member_type' => 'student', 'student_id' => $student->id, 'start_date' => now()->toDateString(), 'status' => 'active']);

        // Student reserves book
        $this->actingAs($student, 'student')->post("/student/library/books/{$book->id}/reserve")->assertRedirect();
        $this->assertDatabaseHas('library_reservations', ['book_id' => $book->id, 'membership_id' => $m->id, 'status' => 'pending']);

        // Parent sees linked child's library membership, blocked from otherStudent
        $this->actingAs($parent, 'parent')->get('/parent/library')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('membership.id', $m->id));

        $this->actingAs($parent, 'parent')->get("/parent/library?student_id={$otherStudent->id}")
            ->assertForbidden();

        // Non-admin roles cannot access admin library routes
        $this->actingAs($teacher, 'teacher')->get('/admin/library')->assertRedirect('/admin/login');
        $this->actingAs($student, 'student')->get('/admin/library/books')->assertRedirect('/admin/login');
        $this->actingAs($parent, 'parent')->get('/admin/library/circulation')->assertRedirect('/admin/login');
    }
}
