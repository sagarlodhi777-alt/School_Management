<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\AssignStudentFeeRequest;
use App\Http\Requests\Finance\FeeDiscountRequest;
use App\Http\Requests\Finance\FeePaymentRequest;
use App\Models\FeeDiscount;
use App\Models\FeePayment;
use App\Models\FeeStructure;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentFee;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StudentFeeController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();
        $classId = $request->integer('school_class_id');

        $studentFees = StudentFee::query()
            ->with([
                'student:id,name,email,admission_no',
                'student.currentEnrollment.schoolClass:id,name',
                'student.currentEnrollment.section:id,name',
                'academicYear:id,name',
                'feeCategory:id,name,code',
                'payments' => fn ($q) => $q->latest()->take(5),
            ])
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('student', fn ($sq) => $sq->where('name', 'like', "%{$search}%")
                        ->orWhere('admission_no', 'like', "%{$search}%"));
            }))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->when($classId > 0, fn ($query) => $query->whereHas('student.currentEnrollment', fn ($q) => $q->where('school_class_id', $classId)))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Accountant/StudentFees', [
            'studentFees' => $studentFees,
            'structures' => FeeStructure::query()
                ->where('status', 'active')
                ->with(['academicYear:id,name', 'schoolClass:id,name', 'feeCategory:id,name'])
                ->get(),
            'students' => Student::query()
                ->where('status', 'active')
                ->with('currentEnrollment.schoolClass:id,name')
                ->orderBy('name')
                ->get(['id', 'name', 'admission_no']),
            'classes' => SchoolClass::query()->where('status', 'active')->orderBy('numeric_level')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'status' => $status,
                'school_class_id' => $classId ?: '',
            ],
        ]);
    }

    public function assign(AssignStudentFeeRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $structure = FeeStructure::findOrFail($data['fee_structure_id']);

        $assignedCount = DB::transaction(function () use ($data, $structure): int {
            $count = 0;

            foreach ($data['student_ids'] as $studentId) {
                $alreadyAssigned = StudentFee::query()
                    ->where('student_id', $studentId)
                    ->where('academic_year_id', $structure->academic_year_id)
                    ->where('fee_structure_id', $structure->id)
                    ->exists();

                if ($alreadyAssigned) {
                    continue;
                }

                StudentFee::create([
                    'student_id' => $studentId,
                    'academic_year_id' => $structure->academic_year_id,
                    'fee_structure_id' => $structure->id,
                    'fee_category_id' => $structure->fee_category_id,
                    'title' => $structure->name,
                    'total_amount' => $structure->amount,
                    'discount_amount' => 0,
                    'paid_amount' => 0,
                    'due_date' => $data['due_date'] ?? $structure->due_date,
                    'status' => 'pending',
                    'remarks' => $data['remarks'] ?? null,
                ]);
                $count++;
            }

            return $count;
        });

        if ($assignedCount === 0) {
            throw ValidationException::withMessages([
                'student_ids' => 'Selected fee structure is already assigned to the selected student(s).',
            ]);
        }

        return back()->with('status', "Fee assigned to {$assignedCount} student(s) successfully.");
    }

    public function collectPayment(FeePaymentRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $accountantId = Auth::guard('accountant')->id();

        $payment = DB::transaction(function () use ($data, $accountantId): FeePayment {
            /** @var StudentFee $studentFee */
            $studentFee = StudentFee::query()->lockForUpdate()->findOrFail($data['student_fee_id']);

            $totalCents = $this->toCents($studentFee->total_amount);
            $discountCents = $this->toCents($studentFee->discount_amount);
            $paidCents = $this->toCents($studentFee->paid_amount);
            $netCents = max(0, $totalCents - $discountCents);
            $remainingCents = max(0, $netCents - $paidCents);
            $amountCents = $this->toCents($data['amount']);

            if ($amountCents > $remainingCents) {
                $remainingFormatted = $this->fromCents($remainingCents);
                throw ValidationException::withMessages([
                    'amount' => "Payment amount exceeds remaining balance ({$remainingFormatted}).",
                ]);
            }

            $payment = FeePayment::create([
                'receipt_number' => 'TMP-' . uniqid('', true),
                'student_fee_id' => $studentFee->id,
                'student_id' => $studentFee->student_id,
                'amount' => $this->fromCents($amountCents),
                'payment_date' => $data['payment_date'],
                'payment_method' => $data['payment_method'],
                'reference_no' => $data['reference_no'] ?? null,
                'remarks' => $data['remarks'] ?? null,
                'collected_by_accountant_id' => $accountantId,
            ]);

            $payment->update([
                'receipt_number' => sprintf('RCP-%s-%05d', date('Y'), $payment->id),
            ]);

            $newPaidCents = $paidCents + $amountCents;

            $studentFee->update([
                'paid_amount' => $this->fromCents($newPaidCents),
                'status' => $newPaidCents >= $netCents ? 'paid' : 'partial',
            ]);

            return $payment->fresh();
        });

        return back()->with('status', "Payment recorded. Receipt: {$payment->receipt_number}");
    }

    public function applyDiscount(FeeDiscountRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $accountantId = Auth::guard('accountant')->id();

        DB::transaction(function () use ($data, $accountantId): void {
            /** @var StudentFee $studentFee */
            $studentFee = StudentFee::query()->lockForUpdate()->findOrFail($data['student_fee_id']);

            $totalCents = $this->toCents($studentFee->total_amount);
            $existingDiscountCents = $this->toCents($studentFee->discount_amount);
            $paidCents = $this->toCents($studentFee->paid_amount);

            $discountCents = $data['discount_type'] === 'percentage'
                ? (int) round(($totalCents * (float) $data['value']) / 100)
                : $this->toCents($data['value']);

            $maxDiscountCents = max(0, $totalCents - $existingDiscountCents - $paidCents);
            if ($discountCents > $maxDiscountCents) {
                $maxFormatted = $this->fromCents($maxDiscountCents);
                throw ValidationException::withMessages([
                    'value' => "Discount exceeds remaining collectable amount ({$maxFormatted}).",
                ]);
            }

            FeeDiscount::create([
                'student_fee_id' => $studentFee->id,
                'student_id' => $studentFee->student_id,
                'title' => $data['title'],
                'discount_type' => $data['discount_type'],
                'value' => $data['value'],
                'amount' => $this->fromCents($discountCents),
                'reason' => $data['reason'] ?? null,
                'applied_by_type' => 'accountant',
                'applied_by_id' => $accountantId,
            ]);

            $newDiscountCents = $existingDiscountCents + $discountCents;
            $newNetCents = max(0, $totalCents - $newDiscountCents);

            $studentFee->update([
                'discount_amount' => $this->fromCents($newDiscountCents),
                'status' => $paidCents >= $newNetCents
                    ? 'paid'
                    : ($paidCents > 0 ? 'partial' : 'pending'),
            ]);
        });

        return back()->with('status', 'Discount / concession applied successfully.');
    }

    private function toCents(float|int|string|null $amount): int
    {
        return (int) round(((float) ($amount ?? 0)) * 100);
    }

    private function fromCents(int $cents): string
    {
        return number_format($cents / 100, 2, '.', '');
    }

    public function receipt(FeePayment $payment): Response
    {
        $payment->load([
            'student:id,name,email,admission_no,registration_number,phone',
            'student.currentEnrollment.schoolClass:id,name',
            'student.currentEnrollment.section:id,name',
            'studentFee.feeCategory:id,name',
            'studentFee.academicYear:id,name',
            'collectedByAccountant:id,name,employee_id',
        ]);

        return Inertia::render('Accountant/Receipt', [
            'payment' => $payment,
        ]);
    }
}

