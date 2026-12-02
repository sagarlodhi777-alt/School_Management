<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Exam\ExamCategoryRequest;
use App\Http\Requests\Exam\ExaminationRequest;
use App\Http\Requests\Exam\ExamScheduleRequest;
use App\Http\Requests\Exam\GradeScaleRequest;
use App\Models\AcademicYear;
use App\Models\ExamCategory;
use App\Models\Examination;
use App\Models\ExamSchedule;
use App\Models\GradeScale;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function categories(): Response
    {
        return Inertia::render('Admin/Exams/Categories', [
            'categories' => ExamCategory::query()->withCount('examinations')->orderBy('name')->get(),
            'grades' => GradeScale::query()->orderByDesc('min_percentage')->get(),
        ]);
    }

    public function storeCategory(ExamCategoryRequest $request): RedirectResponse
    {
        ExamCategory::create($request->validated());

        return back()->with('status', 'Exam category created successfully.');
    }

    public function destroyCategory(ExamCategory $examCategory): RedirectResponse
    {
        $examCategory->delete();

        return back()->with('status', 'Exam category deleted.');
    }

    public function storeGrade(GradeScaleRequest $request): RedirectResponse
    {
        GradeScale::create($request->validated());

        return back()->with('status', 'Grade scale added successfully.');
    }

    public function destroyGrade(GradeScale $gradeScale): RedirectResponse
    {
        $gradeScale->delete();

        return back()->with('status', 'Grade scale removed.');
    }

    public function index(): Response
    {
        return Inertia::render('Admin/Exams/Index', [
            'examinations' => Examination::query()
                ->with(['academicYear:id,name', 'category:id,name'])
                ->withCount('schedules')
                ->latest('start_date')
                ->paginate(10)
                ->withQueryString(),
            'academicYears' => AcademicYear::query()->orderByDesc('start_date')->get(['id', 'name', 'is_current']),
            'categories' => ExamCategory::query()->where('status', 'active')->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(ExaminationRequest $request): RedirectResponse
    {
        Examination::create($request->validated());

        return back()->with('status', 'Examination created successfully.');
    }

    public function show(Examination $examination): Response
    {
        $examination->load([
            'academicYear:id,name',
            'category:id,name',
            'schedules' => fn ($q) => $q->with([
                'schoolClass:id,name',
                'section:id,name',
                'subject:id,name,code',
                'teacher:id,name',
                'marks.student:id,name,admission_no',
            ])->orderBy('exam_date'),
        ]);

        return Inertia::render('Admin/Exams/Show', [
            'examination' => $examination,
            'classes' => SchoolClass::query()
                ->where('status', 'active')
                ->with(['sections' => fn ($q) => $q->where('status', 'active')->orderBy('name')])
                ->orderBy('numeric_level')
                ->get(['id', 'name']),
            'subjects' => Subject::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'code']),
            'teachers' => Teacher::query()->where('status', 'active')->orderBy('name')->get(['id', 'name', 'employee_id']),
        ]);
    }

    public function storeSchedule(ExamScheduleRequest $request, Examination $examination): RedirectResponse
    {
        $examination->schedules()->create($request->validated());

        return back()->with('status', 'Exam schedule added successfully.');
    }

    public function destroySchedule(Examination $examination, ExamSchedule $schedule): RedirectResponse
    {
        abort_unless($schedule->examination_id === $examination->id, 404);
        $schedule->delete();

        return back()->with('status', 'Exam schedule removed.');
    }

    public function approveMarks(Examination $examination, ExamSchedule $schedule): RedirectResponse
    {
        abort_unless($schedule->examination_id === $examination->id, 404);
        $adminId = Auth::guard('admin')->id();

        DB::transaction(function () use ($schedule, $adminId): void {
            $schedule->marks()->update(['approved_by_admin_id' => $adminId]);
            $schedule->update(['marks_status' => 'approved']);
        });

        return back()->with('status', 'Marks approved for this subject.');
    }

    public function publishResults(Examination $examination): RedirectResponse
    {
        $examination->update([
            'results_published' => true,
            'status' => 'published',
            'published_at' => now(),
        ]);

        return back()->with('status', 'Examination results published to students!');
    }
}

