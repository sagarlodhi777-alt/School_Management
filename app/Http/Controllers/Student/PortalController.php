<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\ClassSubject;
use App\Models\ClassTeacher;
use App\Models\FeePayment;
use App\Models\StudentDocument;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortalController extends Controller
{
    public function profile(): Response
    {
        $student = Auth::guard('student')->user();
        $student->load([
            'currentEnrollment.academicYear:id,name',
            'currentEnrollment.schoolClass:id,name,code',
            'currentEnrollment.section:id,name',
            'documents' => fn ($q) => $q->latest(),
        ]);

        return Inertia::render('Student/Profile', [
            'student' => $student,
        ]);
    }

    public function downloadDocument(StudentDocument $document): StreamedResponse
    {
        $student = Auth::guard('student')->user();
        abort_unless((int) $document->student_id === (int) $student->id, 403);
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }

    public function academics(): Response
    {
        $student = Auth::guard('student')->user();
        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->with(['academicYear:id,name', 'schoolClass:id,name,code', 'section:id,name,room_number'])
            ->latest()
            ->first();

        $subjects = collect();
        $teachers = collect();
        $classTeacher = null;

        if ($enrollment) {
            $subjects = ClassSubject::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('status', 'active')
                ->with('subject:id,name,code,type')
                ->get();

            $teachers = TeacherSubjectAssignment::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'active')
                ->with(['teacher:id,name,email,department', 'subject:id,name,code'])
                ->get();

            $classTeacher = ClassTeacher::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'active')
                ->with('teacher:id,name,email,department')
                ->first();
        }

        return Inertia::render('Student/Academics', [
            'enrollment' => $enrollment,
            'subjects' => $subjects,
            'teachers' => $teachers,
            'classTeacher' => $classTeacher,
        ]);
    }

    public function fees(): Response
    {
        $student = Auth::guard('student')->user();

        $fees = $student->studentFees()
            ->with(['academicYear:id,name', 'feeCategory:id,name', 'payments' => fn ($q) => $q->latest('payment_date')])
            ->latest()
            ->get();

        $payments = FeePayment::query()
            ->where('student_id', $student->id)
            ->with('studentFee:id,title')
            ->latest('payment_date')
            ->get();

        $totalFee = round($fees->sum(fn ($f) => $f->net_amount), 2);
        $paidFee = round((float) $fees->sum('paid_amount'), 2);
        $pendingFee = max(0, round($totalFee - $paidFee, 2));

        return Inertia::render('Student/Fees', [
            'fees' => $fees,
            'payments' => $payments,
            'summary' => [
                'totalFee' => $totalFee,
                'paidFee' => $paidFee,
                'pendingFee' => $pendingFee,
            ],
        ]);
    }

    public function receipt(FeePayment $payment): Response
    {
        $student = Auth::guard('student')->user();
        abort_unless((int) $payment->student_id === (int) $student->id, 403);

        $payment->load([
            'student:id,name,email,admission_no',
            'studentFee.feeCategory:id,name',
            'studentFee.academicYear:id,name',
            'collectedByAccountant:id,name',
        ]);

        return Inertia::render('Student/Receipt', [
            'payment' => $payment,
        ]);
    }
}

