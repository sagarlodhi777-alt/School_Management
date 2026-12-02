<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SectionRequest;
use App\Models\SchoolClass;
use App\Models\Section;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SectionController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $schoolClassId = $request->integer('school_class_id');
        $status = $request->string('status')->trim()->value();

        $sections = Section::query()
            ->with('schoolClass:id,name,code')
            ->when($search !== '', fn ($query) => $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('room_number', 'like', "%{$search}%");
            }))
            ->when($schoolClassId > 0, fn ($query) => $query->where('school_class_id', $schoolClassId))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderBy('school_class_id')
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Academic/Sections', [
            'sections' => $sections,
            'classes' => SchoolClass::query()->orderBy('numeric_level')->orderBy('name')->get(['id', 'name', 'code']),
            'filters' => [
                'search' => $search,
                'school_class_id' => $schoolClassId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function store(SectionRequest $request): RedirectResponse
    {
        Section::create($request->validated());

        return back()->with('status', 'Section created successfully.');
    }

    public function update(SectionRequest $request, Section $section): RedirectResponse
    {
        $section->update($request->validated());

        return back()->with('status', 'Section updated successfully.');
    }

    public function destroy(Section $section): RedirectResponse
    {
        $section->delete();

        return back()->with('status', 'Section deleted successfully.');
    }
}

