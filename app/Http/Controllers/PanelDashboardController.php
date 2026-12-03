<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use App\Models\Examination;
use App\Models\ExamSchedule;
use App\Models\Expense;
use App\Models\FeePayment;
use App\Models\Homework;
use App\Models\HomeworkSubmission;
use App\Models\SchoolClass;
use App\Models\SchoolNotification;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Teacher;
use App\Models\Timetable;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class PanelDashboardController extends Controller
{
    public function admin(): Response
    {
        $user = Auth::guard('admin')->user();
        $today = now()->toDateString();

        $totalBilled = (float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net');
        $totalCollected = (float) FeePayment::sum('amount');

        $todayAttendance = StudentAttendance::query()
            ->whereDate('attendance_date', $today)
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('Dashboard/AdminDashboard', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'status' => $user->status,
            ],
            'stats' => [
                'totalStudents' => Student::where('status', 'active')->count(),
                'totalTeachers' => Teacher::where('status', 'active')->count(),
                'totalClasses' => SchoolClass::where('status', 'active')->count(),
                'currentYear' => AcademicYear::where('is_current', true)->value('name') ?? 'Not Set',
                'totalCollected' => $totalCollected,
                'totalPending' => max(0, round($totalBilled - $totalCollected, 2)),
                'totalBilled' => $totalBilled,
                'todayPresent' => (int) ($todayAttendance['present'] ?? 0),
                'todayAbsent' => (int) ($todayAttendance['absent'] ?? 0),
                'todayLate' => (int) ($todayAttendance['late'] ?? 0),
            ],
            'recentPayments' => FeePayment::query()
                ->with('student:id,name,admission_no')
                ->latest('payment_date')
                ->take(5)
                ->get(),
            'upcomingExams' => Examination::query()
                ->orderBy('start_date')
                ->take(4)
                ->get(['id', 'name', 'start_date', 'end_date', 'status', 'results_published']),
        ]);
    }

    public function teacher(): Response
    {
        $teacher = Auth::guard('teacher')->user();
        $todayDay = strtolower(now()->format('l'));

        $subjectAssignments = $teacher->subjectAssignments()->where('status', 'active')->get();
        $classTeachers = $teacher->classTeacherAssignments()->where('status', 'active')->get();

        $sectionPairs = $subjectAssignments
            ->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id])
            ->merge($classTeachers->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id]))
            ->unique(fn ($p) => implode('-', $p))
            ->values();

        $totalStudents = 0;
        if ($sectionPairs->isNotEmpty()) {
            $totalStudents = StudentEnrollment::query()
                ->where('status', 'enrolled')
                ->where(function ($query) use ($sectionPairs) {
                    foreach ($sectionPairs as [$yearId, $classId, $sectionId]) {
                        $query->orWhere(fn ($q) => $q->where('academic_year_id', $yearId)
                            ->where('school_class_id', $classId)
                            ->where('section_id', $sectionId));
                    }
                })
                ->count();
        }

        $todayTimetable = Timetable::query()
            ->where('teacher_id', $teacher->id)
            ->where('day_of_week', $todayDay)
            ->where('status', 'active')
            ->with(['period:id,name,start_time,end_time,sort_order', 'schoolClass:id,name', 'section:id,name', 'subject:id,name'])
            ->get()
            ->sortBy(fn ($t) => $t->period?->sort_order ?? 0)
            ->values();

        return Inertia::render('Dashboard/TeacherDashboard', [
            'user' => [
                'id' => $teacher->id,
                'name' => $teacher->name,
                'email' => $teacher->email,
                'status' => $teacher->status,
            ],
            'stats' => [
                'assignedClasses' => $sectionPairs->count(),
                'assignedSubjects' => $subjectAssignments->pluck('subject_id')->unique()->count(),
                'totalStudents' => $totalStudents,
                'activeHomework' => Homework::where('teacher_id', $teacher->id)->where('status', 'published')->count(),
                'pendingMarks' => ExamSchedule::where('teacher_id', $teacher->id)->where('marks_status', 'pending')->count(),
            ],
            'todayTimetable' => $todayTimetable,
            'notifications' => SchoolNotification::query()
                ->where('status', 'active')
                ->whereIn('target_audience', ['all', 'teachers'])
                ->latest('published_at')
                ->take(4)
                ->get(['id', 'title', 'category', 'published_at']),
        ]);
    }

    public function student(): Response
    {
        $student = Auth::guard('student')->user();
        $todayDay = strtolower(now()->format('l'));

        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->with(['academicYear:id,name', 'schoolClass:id,name', 'section:id,name'])
            ->latest()
            ->first();

        $todayTimetable = collect();
        $pendingHomework = 0;
        $upcomingExams = 0;

        if ($enrollment) {
            $todayTimetable = Timetable::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('day_of_week', $todayDay)
                ->where('status', 'active')
                ->with(['period:id,name,start_time,end_time,sort_order', 'subject:id,name', 'teacher:id,name'])
                ->get()
                ->sortBy(fn ($t) => $t->period?->sort_order ?? 0)
                ->values();

            $publishedHwIds = Homework::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'published')
                ->pluck('id');

            $submittedCount = HomeworkSubmission::query()
                ->where('student_id', $student->id)
                ->whereIn('homework_id', $publishedHwIds)
                ->count();

            $pendingHomework = max(0, $publishedHwIds->count() - $submittedCount);

            $upcomingExams = ExamSchedule::query()
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->whereDate('exam_date', '>=', now()->toDateString())
                ->count();
        }

        $attendanceAll = StudentAttendance::where('student_id', $student->id)->get();
        $attTotal = $attendanceAll->count();
        $attPresent = $attendanceAll->whereIn('status', ['present', 'late'])->count();
        $attPercentage = $attTotal > 0 ? round(($attPresent / $attTotal) * 100, 1) : 0;

        $fees = $student->studentFees()->get();
        $totalFee = round($fees->sum(fn ($f) => $f->net_amount), 2);
        $paidFee = round((float) $fees->sum('paid_amount'), 2);

        return Inertia::render('Dashboard/StudentDashboard', [
            'user' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'admission_no' => $student->admission_no,
                'status' => $student->status,
            ],
            'enrollment' => $enrollment,
            'stats' => [
                'attendancePercentage' => $attPercentage,
                'attendanceTotal' => $attTotal,
                'pendingHomework' => $pendingHomework,
                'upcomingExams' => $upcomingExams,
                'totalFee' => $totalFee,
                'paidFee' => $paidFee,
                'pendingFee' => max(0, round($totalFee - $paidFee, 2)),
            ],
            'todayTimetable' => $todayTimetable,
            'notifications' => SchoolNotification::query()
                ->where('status', 'active')
                ->whereIn('target_audience', ['all', 'students'])
                ->latest('published_at')
                ->take(4)
                ->get(['id', 'title', 'category', 'published_at']),
        ]);
    }

    public function accountant(): Response
    {
        $accountant = Auth::guard('accountant')->user();
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();

        $totalBilled = (float) StudentFee::selectRaw('COALESCE(SUM(total_amount - discount_amount), 0) as net')->value('net');
        $totalCollected = (float) StudentFee::sum('paid_amount');

        return Inertia::render('Dashboard/AccountantDashboard', [
            'user' => [
                'id' => $accountant->id,
                'name' => $accountant->name,
                'email' => $accountant->email,
                'status' => $accountant->status,
            ],
            'stats' => [
                'totalFees' => $totalBilled,
                'totalCollected' => $totalCollected,
                'pendingFees' => max(0, round($totalBilled - $totalCollected, 2)),
                'todayCollection' => (float) FeePayment::whereDate('payment_date', $today)->sum('amount'),
                'monthlyCollection' => (float) FeePayment::whereDate('payment_date', '>=', $monthStart)->sum('amount'),
                'monthlyExpenses' => (float) Expense::whereDate('expense_date', '>=', $monthStart)->sum('amount'),
            ],
            'recentPayments' => FeePayment::query()
                ->with(['student:id,name,admission_no', 'studentFee:id,title'])
                ->latest('payment_date')
                ->take(5)
                ->get(),
        ]);
    }

    public function parent(Request $request, ParentPortalService $portalService): Response
    {
        $parent = Auth::guard('parent')->user();
        $children = $portalService->getLinkedChildren($parent);
        $activeChild = $portalService->resolveAuthorizedChild(
            $parent,
            $request->integer('student_id') ?: null
        );

        $currentYear = AcademicYear::where('is_current', true)->value('name') ?? 'Not Set';

        $attendance = $activeChild
            ? $portalService->getAttendanceData($activeChild)
            : [
                'summary' => ['total' => 0, 'present' => 0, 'late' => 0, 'absent' => 0, 'leave' => 0, 'percentage' => 0],
                'monthlyBreakdown' => collect(),
            ];

        $examData = $activeChild
            ? $portalService->getExamData($activeChild)
            : ['latestResultSummary' => null];

        $feeData = $activeChild
            ? $portalService->getFeeSummary($activeChild)
            : [
                'summary' => ['totalBilled' => 0, 'totalDiscount' => 0, 'totalApplicable' => 0, 'totalPaid' => 0, 'outstanding' => 0],
                'upcomingDues' => collect(),
                'payments' => collect(),
            ];

        $activities = $activeChild
            ? $portalService->getUpcomingActivities($activeChild)
            : ['upcomingHomework' => collect(), 'upcomingExams' => collect()];

        $readIds = $portalService->getReadNotificationIds($parent);
        $notifications = $portalService->notificationQueryForParent($parent, $children)
            ->latest('published_at')
            ->take(5)
            ->get()
            ->map(function ($n) use ($readIds) {
                $n->setAttribute('is_read', in_array($n->id, $readIds, true));

                return $n;
            });

        return Inertia::render('Dashboard/ParentDashboard', [
            'user' => [
                'id' => $parent->id,
                'name' => $parent->name,
                'email' => $parent->email,
                'phone' => $parent->phone,
                'occupation' => $parent->occupation,
                'status' => $parent->status,
            ],
            'currentYear' => $currentYear,
            'children' => $children,
            'activeChild' => $activeChild,
            'attendanceSummary' => $attendance['summary'],
            'monthlyAttendance' => $attendance['monthlyBreakdown'],
            'latestResult' => $examData['latestResultSummary'],
            'feeSummary' => $feeData['summary'],
            'upcomingDues' => $feeData['upcomingDues']->take(3)->values(),
            'recentPayments' => $feeData['payments']->take(4)->values(),
            'upcomingHomework' => $activities['upcomingHomework'],
            'upcomingExams' => $activities['upcomingExams'],
            'notifications' => $notifications,
        ]);
    }
}
