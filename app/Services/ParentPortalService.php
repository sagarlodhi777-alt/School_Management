<?php

namespace App\Services;

use App\Models\ClassTeacher;
use App\Models\Examination;
use App\Models\ExamSchedule;
use App\Models\FeePayment;
use App\Models\GradeScale;
use App\Models\Homework;
use App\Models\ParentAccount;
use App\Models\ParentNotificationRead;
use App\Models\SchoolNotification;
use App\Models\Student;
use App\Models\StudentAttendance;
use App\Models\TeacherSubjectAssignment;
use Illuminate\Support\Collection;

class ParentPortalService
{
    /**
     * Return all students linked to the given parent with current enrollment metadata.
     */
    public function getLinkedChildren(ParentAccount $parent): Collection
    {
        return $parent->children()
            ->with([
                'currentEnrollment.academicYear:id,name,is_current',
                'currentEnrollment.schoolClass:id,name,code',
                'currentEnrollment.section:id,name,room_number',
            ])
            ->orderByDesc('parent_student.is_primary')
            ->orderBy('students.name')
            ->get();
    }

    /**
     * Resolve and strictly authorize the active child for this parent.
     * Prevents cross-parent access and student_id manipulation.
     */
    public function resolveAuthorizedChild(
        ParentAccount $parent,
        ?int $studentId = null,
        ?string $permission = null
    ): ?Student {
        $query = $parent->children()->with([
            'currentEnrollment.academicYear:id,name,is_current',
            'currentEnrollment.schoolClass:id,name,code',
            'currentEnrollment.section:id,name,room_number',
        ]);

        if ($studentId !== null && $studentId > 0) {
            $child = $query->where('students.id', $studentId)->first();
            abort_if(! $child, 403, 'You are not authorized to access this student record.');
        } else {
            $child = $query
                ->orderByDesc('parent_student.is_primary')
                ->orderBy('students.name')
                ->first();
        }

        if ($child && $permission !== null && ! (bool) ($child->pivot->{$permission} ?? false)) {
            abort(403, 'You do not have permission to access this module for this student.');
        }

        return $child;
    }

    /**
     * Compute attendance records and summary using actual recorded school days only.
     */
    public function getAttendanceData(Student $student, ?string $month = null): array
    {
        $allRecords = StudentAttendance::query()
            ->where('student_id', $student->id)
            ->orderByDesc('attendance_date')
            ->get();

        $filteredRecords = ($month !== null && $month !== '')
            ? $allRecords->filter(fn ($r) => str_starts_with($r->attendance_date->format('Y-m-d'), $month))->values()
            : $allRecords;

        $total = $allRecords->count();
        $present = $allRecords->where('status', 'present')->count();
        $late = $allRecords->where('status', 'late')->count();
        $absent = $allRecords->where('status', 'absent')->count();
        $leave = $allRecords->where('status', 'leave')->count();
        $percentage = $total > 0 ? round((($present + $late) / $total) * 100, 1) : 0;

        $monthlyBreakdown = $allRecords
            ->groupBy(fn ($r) => $r->attendance_date->format('Y-m'))
            ->map(function (Collection $items, string $ym) {
                $mTotal = $items->count();
                $mPresent = $items->where('status', 'present')->count();
                $mLate = $items->where('status', 'late')->count();

                return [
                    'month' => $ym,
                    'total' => $mTotal,
                    'present' => $mPresent,
                    'late' => $mLate,
                    'absent' => $items->where('status', 'absent')->count(),
                    'leave' => $items->where('status', 'leave')->count(),
                    'percentage' => $mTotal > 0 ? round((($mPresent + $mLate) / $mTotal) * 100, 1) : 0,
                ];
            })
            ->values();

        return [
            'records' => $filteredRecords,
            'summary' => [
                'total' => $total,
                'present' => $present,
                'late' => $late,
                'absent' => $absent,
                'leave' => $leave,
                'percentage' => $percentage,
            ],
            'monthlyBreakdown' => $monthlyBreakdown,
        ];
    }

    /**
     * Return upcoming schedules and ONLY officially published examination results.
     */
    public function getExamData(Student $student): array
    {
        $enrollment = $student->enrollments()
            ->where('status', 'enrolled')
            ->latest()
            ->first();

        if (! $enrollment) {
            return [
                'enrolled' => false,
                'schedules' => collect(),
                'publishedResults' => collect(),
                'latestResultSummary' => null,
            ];
        }

        $schedules = ExamSchedule::query()
            ->where('school_class_id', $enrollment->school_class_id)
            ->where('section_id', $enrollment->section_id)
            ->whereHas('examination', fn ($q) => $q->where('academic_year_id', $enrollment->academic_year_id))
            ->with(['examination:id,name,results_published,start_date,end_date', 'subject:id,name,code'])
            ->orderBy('exam_date')
            ->get();

        $publishedExaminations = Examination::query()
            ->where('results_published', true)
            ->with([
                'academicYear:id,name',
                'category:id,name',
                'schedules' => fn ($q) => $q
                    ->where('school_class_id', $enrollment->school_class_id)
                    ->where('section_id', $enrollment->section_id)
                    ->with([
                        'subject:id,name,code',
                        'marks' => fn ($mq) => $mq->where('student_id', $student->id),
                    ]),
            ])
            ->latest('start_date')
            ->get();

        $publishedResults = $publishedExaminations->map(function (Examination $exam) {
            $subjects = $exam->schedules->map(function (ExamSchedule $schedule) {
                $mark = $schedule->marks->first();
                $obtained = $mark && ! $mark->is_absent ? (float) $mark->marks_obtained : 0.0;
                $full = (float) $schedule->full_marks;
                $pass = (float) $schedule->pass_marks;
                $pct = $full > 0 ? round(($obtained / $full) * 100, 1) : 0.0;
                $passed = $mark && ! $mark->is_absent && $obtained >= $pass;

                return [
                    'schedule_id' => $schedule->id,
                    'subject_name' => $schedule->subject?->name,
                    'subject_code' => $schedule->subject?->code,
                    'full_marks' => $full,
                    'pass_marks' => $pass,
                    'marks_obtained' => $mark ? (float) $mark->marks_obtained : null,
                    'is_absent' => (bool) ($mark?->is_absent ?? false),
                    'percentage' => $pct,
                    'grade' => $mark && ! $mark->is_absent ? GradeScale::resolveGrade($pct) : null,
                    'passed' => $passed,
                    'remarks' => $mark?->remarks,
                ];
            })->values();

            $totalFull = (float) $subjects->sum('full_marks');
            $totalObtained = (float) $subjects->sum(fn ($s) => $s['is_absent'] || $s['marks_obtained'] === null ? 0 : $s['marks_obtained']);
            $overallPct = $totalFull > 0 ? round(($totalObtained / $totalFull) * 100, 1) : 0.0;
            $allPassed = $subjects->isNotEmpty() && $subjects->every(fn ($s) => $s['passed']);

            return [
                'id' => $exam->id,
                'name' => $exam->name,
                'academic_year' => $exam->academicYear?->name,
                'category' => $exam->category?->name,
                'start_date' => $exam->start_date?->format('Y-m-d'),
                'end_date' => $exam->end_date?->format('Y-m-d'),
                'subjects' => $subjects,
                'total_marks' => $totalFull,
                'obtained_marks' => $totalObtained,
                'percentage' => $overallPct,
                'grade' => $totalFull > 0 ? GradeScale::resolveGrade($overallPct) : null,
                'passed' => $allPassed,
            ];
        })->values();

        return [
            'enrolled' => true,
            'schedules' => $schedules,
            'publishedResults' => $publishedResults,
            'latestResultSummary' => $publishedResults->first(),
        ];
    }

    /**
     * Compute fee summary using StudentFee & FeePayment records.
     * Outstanding Amount = Total Applicable Fee - Total Successful Payments.
     */
    public function getFeeSummary(Student $student): array
    {
        $fees = $student->studentFees()
            ->with([
                'academicYear:id,name',
                'feeCategory:id,name',
                'feeStructure:id,name,frequency',
                'discounts:id,student_fee_id,title,discount_type,value,amount',
                'payments' => fn ($q) => $q->latest('payment_date'),
            ])
            ->latest()
            ->get();

        $payments = FeePayment::query()
            ->where('student_id', $student->id)
            ->with('studentFee:id,title')
            ->latest('payment_date')
            ->get();

        $totalBilled = round((float) $fees->sum('total_amount'), 2);
        $totalDiscount = round((float) $fees->sum('discount_amount'), 2);
        $totalApplicable = round((float) $fees->sum('net_amount'), 2);
        $totalPaid = round((float) $payments->sum('amount'), 2);
        $outstanding = max(0, round($totalApplicable - $totalPaid, 2));

        $upcomingDues = $fees
            ->filter(fn ($f) => $f->balance_amount > 0 && $f->due_date !== null)
            ->sortBy('due_date')
            ->values();

        return [
            'fees' => $fees,
            'payments' => $payments,
            'upcomingDues' => $upcomingDues,
            'summary' => [
                'totalBilled' => $totalBilled,
                'totalDiscount' => $totalDiscount,
                'totalApplicable' => $totalApplicable,
                'totalPaid' => $totalPaid,
                'outstanding' => $outstanding,
            ],
        ];
    }

    /**
     * Return upcoming homework, exams, and relevant notifications for a child.
     */
    public function getUpcomingActivities(Student $student): array
    {
        $enrollment = $student->enrollments()->where('status', 'enrolled')->latest()->first();

        $upcomingHomework = collect();
        $upcomingExams = collect();

        if ($enrollment) {
            $upcomingHomework = Homework::query()
                ->where('academic_year_id', $enrollment->academic_year_id)
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->where('status', 'published')
                ->whereDate('submission_date', '>=', now()->toDateString())
                ->with(['subject:id,name', 'teacher:id,name'])
                ->orderBy('submission_date')
                ->take(5)
                ->get();

            $upcomingExams = ExamSchedule::query()
                ->where('school_class_id', $enrollment->school_class_id)
                ->where('section_id', $enrollment->section_id)
                ->whereDate('exam_date', '>=', now()->toDateString())
                ->with(['examination:id,name', 'subject:id,name'])
                ->orderBy('exam_date')
                ->take(5)
                ->get();
        }

        return [
            'upcomingHomework' => $upcomingHomework,
            'upcomingExams' => $upcomingExams,
        ];
    }

    /**
     * Return authorized class teacher & subject teachers (public academic fields only).
     */
    public function getAuthorizedTeachers(Student $student): array
    {
        $enrollment = $student->enrollments()->where('status', 'enrolled')->latest()->first();

        if (! $enrollment) {
            return [
                'classTeacher' => null,
                'subjectTeachers' => collect(),
            ];
        }

        $classTeacher = ClassTeacher::query()
            ->where('academic_year_id', $enrollment->academic_year_id)
            ->where('school_class_id', $enrollment->school_class_id)
            ->where('section_id', $enrollment->section_id)
            ->where('status', 'active')
            ->with('teacher:id,name,email,department,qualification')
            ->first();

        $subjectTeachers = TeacherSubjectAssignment::query()
            ->where('academic_year_id', $enrollment->academic_year_id)
            ->where('school_class_id', $enrollment->school_class_id)
            ->where('section_id', $enrollment->section_id)
            ->where('status', 'active')
            ->with(['teacher:id,name,email,department,qualification', 'subject:id,name,code'])
            ->get();

        return [
            'classTeacher' => $classTeacher,
            'subjectTeachers' => $subjectTeachers,
        ];
    }

    /**
     * Build a query for SchoolNotifications visible to this parent based on linked children.
     */
    public function notificationQueryForParent(ParentAccount $parent, Collection $children)
    {
        $enrollments = $children
            ->map(fn ($c) => $c->currentEnrollment)
            ->filter();

        return SchoolNotification::query()
            ->where('status', 'active')
            ->where(function ($query) use ($enrollments) {
                $query->whereIn('target_audience', ['all', 'parents']);

                foreach ($enrollments as $enr) {
                    $query->orWhere(function ($q) use ($enr) {
                        $q->where('target_audience', 'class')
                            ->where('school_class_id', $enr->school_class_id)
                            ->where(function ($sq) use ($enr) {
                                $sq->whereNull('section_id')
                                    ->orWhere('section_id', $enr->section_id);
                            });
                    });
                }
            });
    }

    /**
     * Return read notification IDs for the parent.
     */
    public function getReadNotificationIds(ParentAccount $parent): array
    {
        return ParentNotificationRead::query()
            ->where('parent_id', $parent->id)
            ->pluck('school_notification_id')
            ->all();
    }
}
