<?php

namespace App\Http\Controllers\Accountant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Finance\FeeStructureRequest;
use App\Models\AcademicYear;
use App\Models\FeeCategory;
use App\Models\FeeStructure;
use App\Models\SchoolClass;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FeeStructureController extends Controller
{
    public function index(Request $request): Response
    {
        $yearId = $request->integer('academic_year_id');
        $classId = $request->integer('school_class_id');
        $status = $request->string('status')->trim()->value();

        $structures = FeeStructure::query()
            ->with([
                'academicYear:id,name',
                'schoolClass:id,name,code',
                'feeCategory:id,name,code',
            ])
            ->when($yearId > 0, fn ($query) => $query->where('academic_year_id', $yearId))
            ->when($classId > 0, fn ($query) => $query->where('school_class_id', $classId))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Accountant/FeeStructures', [
            'structures' => $structures,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'classes' => SchoolClass::query()->where('status', 'active')->orderBy('numeric_level')->orderBy('name')->get(['id', 'name', 'code']),
            'categories' => FeeCategory::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'code']),
            'filters' => [
                'academic_year_id' => $yearId ?: '',
                'school_class_id' => $classId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function store(FeeStructureRequest $request): RedirectResponse
    {
        FeeStructure::create($request->validated());

        return back()->with('status', 'Fee structure created successfully.');
    }

    public function update(FeeStructureRequest $request, FeeStructure $feeStructure): RedirectResponse
    {
        $feeStructure->update($request->validated());

        return back()->with('status', 'Fee structure updated successfully.');
    }

    public function destroy(FeeStructure $feeStructure): RedirectResponse
    {
        $feeStructure->delete();

        return back()->with('status', 'Fee structure deleted successfully.');
    }
}

