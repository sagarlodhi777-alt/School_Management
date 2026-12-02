<?php

namespace Tests\Feature;

use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\FeeStructure;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFee;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Phase3AccountantFeeManagementTest extends TestCase
{
    use RefreshDatabase;

    private Admin $admin;

    private Accountant $accountant;

    private AcademicYear $year;

    private SchoolClass $class10;

    private Student $student;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = Admin::create([
            'name' => 'Admin',
            'email' => 'admin@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->accountant = Accountant::create([
            'name' => 'Chief Accountant',
            'email' => 'accountant@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
        ]);

        $this->year = AcademicYear::create([
            'name' => '2026-2027',
            'start_date' => '2026-04-01',
            'end_date' => '2027-03-31',
            'is_current' => true,
            'status' => 'active',
        ]);

        $this->class10 = SchoolClass::create([
            'name' => 'Grade 10',
            'code' => 'G10',
            'numeric_level' => 10,
            'status' => 'active',
        ]);

        $this->student = Student::create([
            'name' => 'Karan Mehta',
            'email' => 'karan@school.edu',
            'password' => 'Secret@123',
            'status' => 'active',
            'admission_no' => 'ADM-2026-0001',
        ]);
    }

    public function test_non_accountant_cannot_access_accountant_routes(): void
    {
        $this->get('/accountant/fee-structures')->assertRedirect('/accountant/login');
        $this->actingAs($this->student, 'student')
            ->get('/accountant/student-fees')
            ->assertRedirect('/accountant/login');
    }

    public function test_complete_fee_workflow_and_expense_reporting(): void
    {
        // 1. Admin creates Fee Category
        $this->actingAs($this->admin, 'admin');
        $this->post('/admin/fees/categories', [
            'name' => 'Tuition Fee',
            'code' => 'TUI',
            'status' => 'active',
        ])->assertRedirect();

        $category = FeeCategory::where('code', 'TUI')->firstOrFail();

        // 2. Accountant creates Fee Structure
        $this->actingAs($this->accountant, 'accountant');
        $this->post('/accountant/fee-structures', [
            'academic_year_id' => $this->year->id,
            'school_class_id' => $this->class10->id,
            'fee_category_id' => $category->id,
            'name' => 'Annual Tuition 2026',
            'amount' => 1000.00,
            'frequency' => 'annual',
            'due_date' => '2026-05-01',
            'status' => 'active',
        ])->assertRedirect();

        $structure = FeeStructure::firstOrFail();

        // 3. Assign Fee to Student
        $this->post('/accountant/student-fees/assign', [
            'fee_structure_id' => $structure->id,
            'student_ids' => [$this->student->id],
        ])->assertRedirect();

        $studentFee = StudentFee::firstOrFail();
        $this->assertEquals(1000.00, (float) $studentFee->total_amount);
        $this->assertSame('pending', $studentFee->status);

        // 4. Apply 10% Discount (100.00 -> net 900.00)
        $this->post('/accountant/student-fees/discount', [
            'student_fee_id' => $studentFee->id,
            'title' => 'Merit Scholarship',
            'discount_type' => 'percentage',
            'value' => 10,
        ])->assertRedirect();

        $studentFee->refresh();
        $this->assertEquals(100.00, (float) $studentFee->discount_amount);
        $this->assertEquals(900.00, $studentFee->net_amount);

        // 5. Overpayment rejected
        $this->post('/accountant/student-fees/collect', [
            'student_fee_id' => $studentFee->id,
            'amount' => 950.00,
            'payment_date' => '2026-04-10',
            'payment_method' => 'cash',
        ])->assertSessionHasErrors('amount');

        // 6. Partial payment (400.00)
        $this->post('/accountant/student-fees/collect', [
            'student_fee_id' => $studentFee->id,
            'amount' => 400.00,
            'payment_date' => '2026-04-10',
            'payment_method' => 'upi',
            'reference_no' => 'UPI-12345',
        ])->assertRedirect();

        $studentFee->refresh();
        $this->assertEquals(400.00, (float) $studentFee->paid_amount);
        $this->assertEquals(500.00, $studentFee->balance_amount);
        $this->assertSame('partial', $studentFee->status);

        // 7. Remaining payment (500.00) -> status paid
        $this->post('/accountant/student-fees/collect', [
            'student_fee_id' => $studentFee->id,
            'amount' => 500.00,
            'payment_date' => '2026-04-15',
            'payment_method' => 'bank_transfer',
        ])->assertRedirect();

        $studentFee->refresh();
        $this->assertEquals(900.00, (float) $studentFee->paid_amount);
        $this->assertEquals(0.00, $studentFee->balance_amount);
        $this->assertSame('paid', $studentFee->status);

        $payment = FeePayment::firstOrFail();
        $this->get("/accountant/payments/{$payment->id}/receipt")->assertOk();

        // 8. Expenses
        $this->post('/accountant/expense-categories', [
            'name' => 'Utilities',
            'status' => 'active',
        ])->assertRedirect();

        $expCat = ExpenseCategory::firstOrFail();
        $this->post('/accountant/expenses', [
            'expense_category_id' => $expCat->id,
            'title' => 'Electricity Bill',
            'amount' => 250.00,
            'expense_date' => '2026-04-15',
            'payment_method' => 'bank_transfer',
        ])->assertRedirect();

        $this->assertDatabaseCount('expenses', 1);

        // 9. Reports & Admin Overview render cleanly
        $this->get('/accountant/reports')->assertOk();

        $this->actingAs($this->admin, 'admin');
        $this->get('/admin/fees/overview')->assertOk();
    }
}

