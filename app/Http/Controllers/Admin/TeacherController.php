<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ClassTeacherRequest;
use App\Http\Requests\Admin\DocumentUploadRequest;
use App\Http\Requests\Admin\TeacherAssignmentRequest;
use App\Http\Requests\Admin\TeacherRequest;
use App\Models\AcademicYear;
use App\Models\ClassTeacher;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherDocument;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TeacherController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $teachers = Teacher::query()
            ->withCount(['subjectAssignments', 'classTeacherAssignments'])
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('employee_id', 'like', "%{$search}%")
                    ->orWhere('department', 'like', "%{$search}%");
            }))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Teachers/Index', [
            'teachers' => $teachers,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(TeacherRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $nextNumber = (Teacher::withTrashed()->max('id') ?? 0) + 1;

        Teacher::create([
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'password' => $data['password'],
            'status' => $data['status'],
            'employee_id' => ! empty($data['employee_id']) ? $data['employee_id'] : sprintf('TCH-%04d', $nextNumber),
            'phone' => $data['phone'] ?? null,
            'department' => $data['department'] ?? null,
            'qualification' => $data['qualification'] ?? null,
            'joining_date' => $data['joining_date'] ?? now()->toDateString(),
            'specialization' => $data['specialization'] ?? null,
            'gender' => $data['gender'] ?? null,
            'address' => $data['address'] ?? null,
        ]);

        return back()->with('status', 'Teacher added successfully.');
    }

    public function show(Teacher $teacher): Response
    {
        $teacher->load([
            'documents' => fn ($q) => $q->latest(),
            'subjectAssignments' => fn ($q) => $q->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'section:id,name',
                'subject:id,name,code',
            ])->latest(),
            'classTeacherAssignments' => fn ($q) => $q->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'section:id,name',
            ])->latest(),
        ]);

        return Inertia::render('Admin/Teachers/Show', [
            'teacher' => $teacher,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'classes' => SchoolClass::query()
                ->where('status', 'active')
                ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->orderBy('numeric_level')
                ->orderBy('name')
                ->get(['id', 'name', 'code']),
            'subjects' => Subject::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function update(TeacherRequest $request, Teacher $teacher): RedirectResponse
    {
        $data = $request->validated();

        $payload = [
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'status' => $data['status'],
            'employee_id' => $data['employee_id'] ?? $teacher->employee_id,
            'phone' => $data['phone'] ?? null,
            'department' => $data['department'] ?? null,
            'qualification' => $data['qualification'] ?? null,
            'joining_date' => $data['joining_date'] ?? $teacher->joining_date,
            'specialization' => $data['specialization'] ?? null,
            'gender' => $data['gender'] ?? null,
            'address' => $data['address'] ?? null,
        ];

        if (! empty($data['password'])) {
            $payload['password'] = $data['password'];
        }

        $teacher->update($payload);

        return back()->with('status', 'Teacher profile updated successfully.');
    }

    public function destroy(Teacher $teacher): RedirectResponse
    {
        $teacher->delete();

        return redirect()->route('admin.teachers.index')->with('status', 'Teacher record deleted successfully.');
    }

    public function assignSubject(TeacherAssignmentRequest $request, Teacher $teacher): RedirectResponse
    {
        $data = $request->validated();

        TeacherSubjectAssignment::create([
            'academic_year_id' => $data['academic_year_id'],
            'teacher_id' => $teacher->id,
            'school_class_id' => $data['school_class_id'],
            'section_id' => $data['section_id'],
            'subject_id' => $data['subject_id'],
            'status' => $data['status'],
        ]);

        return back()->with('status', 'Subject & class assigned to teacher.');
    }

    public function removeSubjectAssignment(Teacher $teacher, TeacherSubjectAssignment $assignment): RedirectResponse
    {
        abort_unless($assignment->teacher_id === $teacher->id, 404);
        $assignment->delete();

        return back()->with('status', 'Teacher subject assignment removed.');
    }

    public function assignClassTeacher(ClassTeacherRequest $request): RedirectResponse
    {
        $data = $request->validated();

        ClassTeacher::updateOrCreate(
            [
                'academic_year_id' => $data['academic_year_id'],
                'school_class_id' => $data['school_class_id'],
                'section_id' => $data['section_id'],
            ],
            [
                'teacher_id' => $data['teacher_id'],
                'status' => $data['status'],
            ],
        );

        return back()->with('status', 'Class teacher assigned successfully.');
    }

    public function removeClassTeacher(ClassTeacher $classTeacher): RedirectResponse
    {
        $classTeacher->delete();

        return back()->with('status', 'Class teacher assignment removed.');
    }

    public function uploadDocument(DocumentUploadRequest $request, Teacher $teacher): RedirectResponse
    {
        $file = $request->file('file');
        $path = $file->store("teacher-documents/{$teacher->id}", 'local');

        $teacher->documents()->create([
            'title' => $request->string('title')->value(),
            'document_type' => $request->string('document_type')->value(),
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getClientMimeType(),
            'file_size' => $file->getSize(),
        ]);

        return back()->with('status', 'Teacher document uploaded successfully.');
    }

    public function downloadDocument(Teacher $teacher, TeacherDocument $document): StreamedResponse
    {
        abort_unless($document->teacher_id === $teacher->id, 404);
        abort_unless(Storage::disk('local')->exists($document->file_path), 404);

        return Storage::disk('local')->download($document->file_path, $document->original_name);
    }

    public function deleteDocument(Teacher $teacher, TeacherDocument $document): RedirectResponse
    {
        abort_unless($document->teacher_id === $teacher->id, 404);

        Storage::disk('local')->delete($document->file_path);
        $document->delete();

        return back()->with('status', 'Teacher document deleted successfully.');
    }
}

