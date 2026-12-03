<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DocumentUploadRequest;
use App\Http\Requests\Admin\StudentEnrollmentRequest;
use App\Http\Requests\Admin\StudentPromotionRequest;
use App\Http\Requests\Admin\StudentRequest;
use App\Http\Requests\Admin\StudentTransferRequest;
use App\Models\AcademicYear;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentDocument;
use App\Models\StudentEnrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();
        $classId = $request->integer('school_class_id');
        $sectionId = $request->integer('section_id');

        $students = Student::query()
            ->with([
                'currentEnrollment.academicYear:id,name',
                'currentEnrollment.schoolClass:id,name,code',
                'currentEnrollment.section:id,name',
            ])
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('admission_no', 'like', "%{$search}%")
                    ->orWhere('registration_number', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->when($classId > 0, fn ($query) => $query->whereHas('currentEnrollment', fn ($q) => $q->where('school_class_id', $classId)))
            ->when($sectionId > 0, fn ($query) => $query->whereHas('currentEnrollment', fn ($q) => $q->where('section_id', $sectionId)))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Students/Index', [
            'students' => $students,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'classes' => SchoolClass::query()
                ->where('status', 'active')
                ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->orderBy('numeric_level')
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'filters' => [
                'search' => $search,
                'status' => $status,
                'school_class_id' => $classId ?: '',
                'section_id' => $sectionId ?: '',
            ],
        ]);
    }

    public function store(StudentRequest $request): RedirectResponse
    {
        if ($tenant = \App\Services\Tenancy\TenantContext::tenant()) {
            app(\App\Services\Tenancy\TenantLimitService::class)->assertCanAddStudent($tenant);
        }

        DB::transaction(function () use ($request): void {
            $data = $request->validated();

            $nextNumber = (Student::withTrashed()->max('id') ?? 0) + 1;
            $year = date('Y');

            $student = Student::create([
                'name' => $data['name'],
                'email' => strtolower($data['email']),
                'password' => $data['password'],
                'status' => $data['status'],
                'admission_no' => ! empty($data['admission_no']) ? $data['admission_no'] : sprintf('ADM-%s-%04d', $year, $nextNumber),
                'registration_number' => ! empty($data['registration_number']) ? $data['registration_number'] : sprintf('REG-%s-%04d', $year, $nextNumber),
                'phone' => $data['phone'] ?? null,
                'date_of_birth' => $data['date_of_birth'] ?? null,
                'gender' => $data['gender'] ?? null,
                'admission_date' => $data['admission_date'] ?? now()->toDateString(),
                'blood_group' => $data['blood_group'] ?? null,
                'address' => $data['address'] ?? null,
                'guardian_name' => $data['guardian_name'] ?? null,
                'guardian_phone' => $data['guardian_phone'] ?? null,
                'guardian_relation' => $data['guardian_relation'] ?? null,
            ]);

            if (! empty($data['academic_year_id']) && ! empty($data['school_class_id']) && ! empty($data['section_id'])) {
                StudentEnrollment::create([
                    'student_id' => $student->id,
                    'academic_year_id' => $data['academic_year_id'],
                    'school_class_id' => $data['school_class_id'],
                    'section_id' => $data['section_id'],
                    'roll_number' => $data['roll_number'] ?? null,
                    'status' => 'enrolled',
                    'enrolled_at' => $data['admission_date'] ?? now()->toDateString(),
                ]);
            }
        });

        return back()->with('status', 'Student admitted successfully.');
    }

    public function show(Student $student): Response
    {
        $student->load([
            'enrollments' => fn ($q) => $q->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'section:id,name',
            ])->latest(),
            'documents' => fn ($q) => $q->latest(),
        ]);

        return Inertia::render('Admin/Students/Show', [
            'student' => $student,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'classes' => SchoolClass::query()
                ->where('status', 'active')
                ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->orderBy('numeric_level')
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
        ]);
    }

    public function update(StudentRequest $request, Student $student): RedirectResponse
    {
        $data = $request->validated();

        $payload = [
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'status' => $data['status'],
            'admission_no' => $data['admission_no'] ?? $student->admission_no,
            'registration_number' => $data['registration_number'] ?? $student->registration_number,
            'phone' => $data['phone'] ?? null,
            'date_of_birth' => $data['date_of_birth'] ?? null,
            'gender' => $data['gender'] ?? null,
            'admission_date' => $data['admission_date'] ?? $student->admission_date,
            'blood_group' => $data['blood_group'] ?? null,
            'address' => $data['address'] ?? null,
            'guardian_name' => $data['guardian_name'] ?? null,
            'guardian_phone' => $data['guardian_phone'] ?? null,
            'guardian_relation' => $data['guardian_relation'] ?? null,
        ];

        if (! empty($data['password'])) {
            $payload['password'] = $data['password'];
        }

        $student->update($payload);

        return back()->with('status', 'Student profile updated successfully.');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $student->delete();

        return redirect()->route('admin.students.index')->with('status', 'Student record deleted successfully.');
    }

    public function allocate(StudentEnrollmentRequest $request, Student $student): RedirectResponse
    {
        $data = $request->validated();

        StudentEnrollment::updateOrCreate(
            [
                'student_id' => $student->id,
                'academic_year_id' => $data['academic_year_id'],
            ],
            [
                'school_class_id' => $data['school_class_id'],
                'section_id' => $data['section_id'],
                'roll_number' => $data['roll_number'] ?? null,
                'status' => 'enrolled',
                'enrolled_at' => now()->toDateString(),
            ],
        );

        return back()->with('status', 'Student class & section allocation saved.');
    }

    public function promote(StudentPromotionRequest $request): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($data): void {
            StudentEnrollment::query()
                ->where('academic_year_id', $data['from_academic_year_id'])
                ->whereIn('student_id', $data['student_ids'])
                ->update(['status' => 'promoted']);

            foreach ($data['student_ids'] as $studentId) {
                StudentEnrollment::updateOrCreate(
                    [
                        'student_id' => $studentId,
                        'academic_year_id' => $data['to_academic_year_id'],
                    ],
                    [
                        'school_class_id' => $data['to_school_class_id'],
                        'section_id' => $data['to_section_id'],
                        'status' => 'enrolled',
                        'enrolled_at' => now()->toDateString(),
                    ],
                );
            }
        });

        return back()->with('status', 'Selected students promoted successfully.');
    }

    public function transfer(StudentTransferRequest $request, Student $student): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($data, $student): void {
            $enrollmentQuery = $student->enrollments()->where('status', 'enrolled');

            if (! empty($data['academic_year_id'])) {
                $enrollmentQuery->where('academic_year_id', $data['academic_year_id']);
            }

            $enrollment = $enrollmentQuery->latest()->first();

            if ($enrollment) {
                $enrollment->update([
                    'status' => 'transferred',
                    'transfer_date' => $data['transfer_date'],
                    'transfer_reason' => $data['transfer_reason'],
                    'transfer_certificate_no' => $data['transfer_certificate_no'] ?? null,
                ]);
            }

            $student->update(['status' => 'transferred']);
        });

        return back()->with('status', 'Student transfer recorded successfully.');
    }

    public function uploadDocument(DocumentUploadRequest $request, Student $student): RedirectResponse
    {
        $file = $request->file('file');
        $path = $file->store("student-documents/{$student->id}", 'local');

        $student->documents()->create([
            'title' => $request->string('title')->value(),
            'document_type' => $request->string('document_type')->value(),
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
        ]);

        return back()->with('status', 'Student document uploaded successfully.');
    }

    public function downloadDocument(Student $student, StudentDocument $document): StreamedResponse
    {
        abort_unless($document->student_id === $student->id, 404);
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }

    public function deleteDocument(Student $student, StudentDocument $document): RedirectResponse
    {
        abort_unless($document->student_id === $student->id, 404);

        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return back()->with('status', 'Student document deleted successfully.');
    }
}

