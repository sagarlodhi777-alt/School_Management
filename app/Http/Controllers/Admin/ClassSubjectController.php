<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ClassSubjectRequest;
use App\Models\AcademicYear;
use App\Models\ClassSubject;
use App\Models\SchoolClass;
use App\Models\Subject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClassSubjectController extends Controller
{
    public function index(Request $request): Response
    {
        $academicYearId = $request->integer('academic_year_id');
        $schoolClassId = $request->integer('school_class_id');
        $status = $request->string('status')->trim()->value();

        $mappings = ClassSubject::query()
            ->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'subject:id,name,code,type',
            ])
            ->when($academicYearId > 0, fn ($query) => $query->where('academic_year_id', $academicYearId))
            ->when($schoolClassId > 0, fn ($query) => $query->where('school_class_id', $schoolClassId))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderByDesc('academic_year_id')
            ->orderBy('school_class_id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Academic/ClassSubjects', [
            'mappings' => $mappings,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'classes' => SchoolClass::query()->where('status', 'active')->orderBy('numeric_level')->orderBy('name')->get(['id', 'name', 'code']),
            'subjects' => Subject::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'code', 'type']),
            'filters' => [
                'academic_year_id' => $academicYearId ?: '',
                'school_class_id' => $schoolClassId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function store(ClassSubjectRequest $request): RedirectResponse
    {
        ClassSubject::create($request->validated());

        return back()->with('status', 'Subject assigned to class successfully.');
    }

    public function update(ClassSubjectRequest $request, ClassSubject $classSubject): RedirectResponse
    {
        $classSubject->update($request->validated());

        return back()->with('status', 'Class-subject mapping updated successfully.');
    }

    public function destroy(ClassSubject $classSubject): RedirectResponse
    {
        $classSubject->delete();

        return back()->with('status', 'Class-subject mapping removed successfully.');
    }
}

