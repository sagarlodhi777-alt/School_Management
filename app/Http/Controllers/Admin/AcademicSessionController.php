<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AcademicSessionRequest;
use App\Models\AcademicSession;
use App\Models\AcademicYear;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AcademicSessionController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->value();
        $academicYearId = $request->integer('academic_year_id');
        $status = $request->string('status')->trim()->value();

        $sessions = AcademicSession::query()
            ->with('academicYear:id,name')
            ->when($search !== '', fn ($query) => $query->where('name', 'like', "%{$search}%"))
            ->when($academicYearId > 0, fn ($query) => $query->where('academic_year_id', $academicYearId))
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->orderByDesc('is_current')
            ->orderByDesc('start_date')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Academic/AcademicSessions', [
            'sessions' => $sessions,
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'filters' => [
                'search' => $search,
                'academic_year_id' => $academicYearId ?: '',
                'status' => $status,
            ],
        ]);
    }

    public function store(AcademicSessionRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request): void {
            $data = $request->validated();

            if (! empty($data['is_current'])) {
                AcademicSession::query()
                    ->where('academic_year_id', $data['academic_year_id'])
                    ->update(['is_current' => false]);
            }

            AcademicSession::create($data);
        });

        return back()->with('status', 'Academic session created successfully.');
    }

    public function update(AcademicSessionRequest $request, AcademicSession $academicSession): RedirectResponse
    {
        DB::transaction(function () use ($request, $academicSession): void {
            $data = $request->validated();

            if (! empty($data['is_current'])) {
                AcademicSession::query()
                    ->where('academic_year_id', $data['academic_year_id'])
                    ->whereKeyNot($academicSession->id)
                    ->update(['is_current' => false]);
            }

            $academicSession->update($data);
        });

        return back()->with('status', 'Academic session updated successfully.');
    }

    public function destroy(AcademicSession $academicSession): RedirectResponse
    {
        $academicSession->delete();

        return back()->with('status', 'Academic session deleted successfully.');
    }
}

