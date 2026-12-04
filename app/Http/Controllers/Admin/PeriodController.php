<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PeriodRequest;
use App\Models\Period;
use App\Models\SchoolClass;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PeriodController extends Controller
{
    public function index(Request $request): Response
    {
        $classFilter = $request->string('school_class_id')->value();

        $periods = Period::query()
            ->with('schoolClass:id,name,code')
            ->when($classFilter === 'global', fn ($q) => $q->whereNull('school_class_id'))
            ->when($classFilter !== '' && $classFilter !== 'global' && is_numeric($classFilter), fn ($q) => $q->where('school_class_id', (int) $classFilter))
            ->orderByRaw('CASE WHEN school_class_id IS NULL THEN 0 ELSE 1 END')
            ->orderBy('school_class_id')
            ->orderBy('sort_order')
            ->orderBy('start_time')
            ->get();

        $classes = SchoolClass::query()
            ->where('status', 'active')
            ->orderBy('numeric_level')
            ->orderBy('name')
            ->get(['id', 'name', 'code']);

        return Inertia::render('Admin/Timetable/Periods', [
            'periods' => $periods,
            'classes' => $classes,
            'filters' => [
                'school_class_id' => $classFilter,
            ],
        ]);
    }

    public function store(PeriodRequest $request): RedirectResponse
    {
        Period::create($request->validated());

        return back()->with('status', 'Period created successfully.');
    }

    public function update(PeriodRequest $request, Period $period): RedirectResponse
    {
        $period->update($request->validated());

        return back()->with('status', 'Period updated successfully.');
    }

    public function destroy(Period $period): RedirectResponse
    {
        $period->delete();

        return back()->with('status', 'Period deleted successfully.');
    }
}
