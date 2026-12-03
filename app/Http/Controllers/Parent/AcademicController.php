<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\Examination;
use App\Models\Homework;
use App\Models\Period;
use App\Models\SchoolSetting;
use App\Models\Timetable;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AcademicController extends Controller
{
    public function __construct(
        private readonly ParentPortalService $portalService
    ) {}

    public function attendance(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        $month = $request->string('month')->trim()->value();
        $attendanceData = $activeChild
            ? $this->portalService->getAttendanceData($activeChild, $month)
            : [
                'records' => collect(),
                'summary' => ['total' => 0, 'present' => 0, 'late' => 0, 'absent' => 0, 'leave' => 0, 'percentage' => 0],
                'monthlyBreakdown' => collect(),
            ];

        return Inertia::render('Parent/Attendance', [
            'children' => $children,
            'activeChild' => $activeChild,
            'records' => $attendanceData['records'],
            'summary' => $attendanceData['summary'],
            'monthlyBreakdown' => $attendanceData['monthlyBreakdown'],
            'filters' => [
                'student_id' => $activeChild?->id ?? '',
                'month' => $month,
            ],
        ]);
    }

    public function exams(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        $examData = $activeChild
            ? $this->portalService->getExamData($activeChild)
            : ['enrolled' => false, 'schedules' => collect(), 'publishedResults' => collect(), 'latestResultSummary' => null];

        return Inertia::render('Parent/Exams', [
            'children' => $children,
            'activeChild' => $activeChild,
            'enrolled' => $examData['enrolled'],
            'schedules' => $examData['schedules'],
            'publishedResults' => $examData['publishedResults'],
        ]);
    }

    public function reportCard(Request $request, Examination $examination): Response
    {
        $parent = Auth::guard('parent')->user();
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        abort_if(! $activeChild, 404, 'No linked student found.');
        abort_unless((bool) $examination->results_published, 403, 'Report card is only available for published examinations.');

        $examData = $this->portalService->getExamData($activeChild);
        $result = collect($examData['publishedResults'])->firstWhere('id', $examination->id);
        abort_if(! $result, 404, 'Examination result not found for this student.');

        $attendanceData = $this->portalService->getAttendanceData($activeChild);
        $settings = SchoolSetting::getAllAsMap();

        return Inertia::render('Parent/ReportCard', [
            'student' => $activeChild,
            'result' => $result,
            'attendanceSummary' => $attendanceData['summary'],
            'school' => [
                'name' => $settings['school_name'] ?? 'SchoolOS Academy',
                'tagline' => $settings['school_tagline'] ?? 'Excellence in Education',
                'address' => $settings['school_address'] ?? '',
                'phone' => $settings['school_phone'] ?? '',
                'email' => $settings['school_email'] ?? '',
            ],
        ]);
    }

    public function homework(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        $homeworks = collect();
        $enrolled = false;

        if ($activeChild) {
            $enrollment = $activeChild->enrollments()->where('status', 'enrolled')->latest()->first();
            $enrolled = (bool) $enrollment;

            if ($enrollment) {
                $homeworks = Homework::query()
                    ->where('academic_year_id', $enrollment->academic_year_id)
                    ->where('school_class_id', $enrollment->school_class_id)
                    ->where('section_id', $enrollment->section_id)
                    ->where('status', 'published')
                    ->with([
                        'subject:id,name,code',
                        'teacher:id,name',
                        'submissions' => fn ($q) => $q->where('student_id', $activeChild->id),
                    ])
                    ->latest('assigned_date')
                    ->get();
            }
        }

        return Inertia::render('Parent/Homework', [
            'children' => $children,
            'activeChild' => $activeChild,
            'enrolled' => $enrolled,
            'homeworks' => $homeworks,
        ]);
    }

    public function downloadHomeworkAttachment(Request $request, Homework $homework): StreamedResponse
    {
        $parent = Auth::guard('parent')->user();
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        abort_if(! $activeChild || $homework->status !== 'published', 403);

        $enrolled = $activeChild->enrollments()
            ->where('status', 'enrolled')
            ->where('academic_year_id', $homework->academic_year_id)
            ->where('school_class_id', $homework->school_class_id)
            ->where('section_id', $homework->section_id)
            ->exists();

        abort_unless($enrolled, 403);
        abort_unless($homework->attachment_path && Storage::disk('local')->exists($homework->attachment_path), 404);

        return Storage::disk('local')->download(
            $homework->attachment_path,
            $homework->attachment_name ?: basename($homework->attachment_path)
        );
    }

    public function timetable(Request $request): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $this->portalService->getLinkedChildren($parent);
        $activeChild = $this->portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null,
            'can_view_academics'
        );

        $entries = collect();
        $enrollment = $activeChild?->enrollments()
            ->where('status', 'enrolled')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name'])
            ->latest()
            ->first();

        if ($enrollment) {
            $entries = Timetable::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'active')
                ->with(['period:id,name,start_time,end_time,sort_order', 'subject:id,name,code', 'teacher:id,name'])
                ->get();
        }

        return Inertia::render('Parent/Timetable', [
            'children' => $children,
            'activeChild' => $activeChild,
            'enrollment' => $enrollment,
            'entries' => $entries,
            'periods' => Period::query()->where('status', 'active')->orderBy('sort_order')->get(),
            'days' => Timetable::DAYS,
        ]);
    }
}
