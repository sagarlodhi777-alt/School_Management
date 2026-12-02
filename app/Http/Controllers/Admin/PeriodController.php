<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PeriodRequest;
use App\Models\Period;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PeriodController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Timetable/Periods', [
            'periods' => Period::query()->orderBy('sort_order')->orderBy('start_time')->get(),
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

