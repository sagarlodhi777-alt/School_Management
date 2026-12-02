<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AcademicYearRequest;
use App\Models\AcademicYear;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AcademicYearController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $status = $request->string('status')->trim()->value();

        $academicYears = AcademicYear::query()
            ->withCount('sessions')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderByDesc('is_current')
            ->orderByDesc('start_date')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Academic/AcademicYears', [
            'academicYears' => $academicYears,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(AcademicYearRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request): void {
            $data = $request->validated();

            if (! empty($data['is_current'])) {
                AcademicYear::query()->update(['is_current' => false]);
            }

            AcademicYear::create($data);
        });

        return back()->with('status', 'Academic year created successfully.');
    }

    public function update(AcademicYearRequest $request, AcademicYear $academicYear): RedirectResponse
    {
        DB::transaction(function () use ($request, $academicYear): void {
            $data = $request->validated();

            if (! empty($data['is_current'])) {
                AcademicYear::query()
                    ->whereKeyNot($academicYear->id)
                    ->update(['is_current' => false]);
            }

            $academicYear->update($data);
        });

        return back()->with('status', 'Academic year updated successfully.');
    }

    public function destroy(AcademicYear $academicYear): RedirectResponse
    {
        if ($academicYear->is_current) {
            return back()->with('error', 'Cannot delete the current active academic year.');
        }

        $academicYear->delete();

        return back()->with('status', 'Academic year deleted successfully.');
    }
}

