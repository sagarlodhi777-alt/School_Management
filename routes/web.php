<?php

use App\Http\Controllers\Accountant\ExpenseController;
use App\Http\Controllers\Accountant\FeeCategoryController;
use App\Http\Controllers\Accountant\FeeStructureController;
use App\Http\Controllers\Accountant\FinancialReportController;
use App\Http\Controllers\Accountant\StudentFeeController;
use App\Http\Controllers\Admin\AcademicSessionController;
use App\Http\Controllers\Admin\AcademicYearController;
use App\Http\Controllers\Admin\AttendanceController as AdminAttendanceController;
use App\Http\Controllers\Admin\ClassSubjectController;
use App\Http\Controllers\Admin\ExamController as AdminExamController;
use App\Http\Controllers\Admin\FeeOversightController;
use App\Http\Controllers\Admin\HomeworkController as AdminHomeworkController;
use App\Http\Controllers\Admin\NotificationController as AdminNotificationController;
use App\Http\Controllers\Admin\PeriodController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\SchoolClassController;
use App\Http\Controllers\Admin\SectionController;
use App\Http\Controllers\Admin\SettingController as AdminSettingController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\SubjectController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\TimetableController as AdminTimetableController;
use App\Http\Controllers\Auth\AccountantAuthController;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\Auth\StudentAuthController;
use App\Http\Controllers\Auth\TeacherAuthController;
use App\Http\Controllers\PanelDashboardController;
use App\Http\Controllers\Student\AttendanceController as StudentAttendanceController;
use App\Http\Controllers\Student\ExamController as StudentExamController;
use App\Http\Controllers\Student\HomeworkController as StudentHomeworkController;
use App\Http\Controllers\Student\NotificationController as StudentNotificationController;
use App\Http\Controllers\Student\PortalController as StudentPortalController;
use App\Http\Controllers\Student\TimetableController as StudentTimetableController;
use App\Http\Controllers\Teacher\AttendanceController as TeacherAttendanceController;
use App\Http\Controllers\Teacher\ExamController as TeacherExamController;
use App\Http\Controllers\Teacher\HomeworkController as TeacherHomeworkController;
use App\Http\Controllers\Teacher\MyClassController;
use App\Http\Controllers\Teacher\NotificationController as TeacherNotificationController;
use App\Http\Controllers\Teacher\TimetableController as TeacherTimetableController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Welcome'))->name('home');

$panels = [
    'admin' => AdminAuthController::class,
    'teacher' => TeacherAuthController::class,
    'student' => StudentAuthController::class,
    'accountant' => AccountantAuthController::class,
];

foreach ($panels as $panel => $controller) {
    Route::prefix($panel)->name("{$panel}.")->group(function () use ($panel, $controller) {
        Route::middleware("guest.{$panel}")->group(function () use ($controller) {
            Route::get('/login', [$controller, 'showLogin'])->name('login');
            Route::post('/login', [$controller, 'login'])->name('login.store');

            Route::get('/forgot-password', [$controller, 'showForgotPassword'])->name('password.request');
            Route::post('/forgot-password', [$controller, 'sendResetLink'])->name('password.email');

            Route::get('/reset-password/{token}', [$controller, 'showResetPassword'])->name('password.reset');
            Route::post('/reset-password', [$controller, 'resetPassword'])->name('password.update');
        });

        Route::middleware("auth.{$panel}")->group(function () use ($panel, $controller) {
            Route::get('/dashboard', [PanelDashboardController::class, $panel])->name('dashboard');
            Route::post('/logout', [$controller, 'logout'])->name('logout');
        });
    });
}

Route::prefix('admin')->name('admin.')->middleware('auth.admin')->group(function () {
    Route::prefix('academic')->name('academic.')->group(function () {
        Route::get('/years', [AcademicYearController::class, 'index'])->name('years.index');
        Route::post('/years', [AcademicYearController::class, 'store'])->name('years.store');
        Route::put('/years/{academicYear}', [AcademicYearController::class, 'update'])->name('years.update');
        Route::delete('/years/{academicYear}', [AcademicYearController::class, 'destroy'])->name('years.destroy');

        Route::get('/sessions', [AcademicSessionController::class, 'index'])->name('sessions.index');
        Route::post('/sessions', [AcademicSessionController::class, 'store'])->name('sessions.store');
        Route::put('/sessions/{academicSession}', [AcademicSessionController::class, 'update'])->name('sessions.update');
        Route::delete('/sessions/{academicSession}', [AcademicSessionController::class, 'destroy'])->name('sessions.destroy');

        Route::get('/classes', [SchoolClassController::class, 'index'])->name('classes.index');
        Route::post('/classes', [SchoolClassController::class, 'store'])->name('classes.store');
        Route::put('/classes/{schoolClass}', [SchoolClassController::class, 'update'])->name('classes.update');
        Route::delete('/classes/{schoolClass}', [SchoolClassController::class, 'destroy'])->name('classes.destroy');

        Route::get('/sections', [SectionController::class, 'index'])->name('sections.index');
        Route::post('/sections', [SectionController::class, 'store'])->name('sections.store');
        Route::put('/sections/{section}', [SectionController::class, 'update'])->name('sections.update');
        Route::delete('/sections/{section}', [SectionController::class, 'destroy'])->name('sections.destroy');

        Route::get('/subjects', [SubjectController::class, 'index'])->name('subjects.index');
        Route::post('/subjects', [SubjectController::class, 'store'])->name('subjects.store');
        Route::put('/subjects/{subject}', [SubjectController::class, 'update'])->name('subjects.update');
        Route::delete('/subjects/{subject}', [SubjectController::class, 'destroy'])->name('subjects.destroy');

        Route::get('/class-subjects', [ClassSubjectController::class, 'index'])->name('class-subjects.index');
        Route::post('/class-subjects', [ClassSubjectController::class, 'store'])->name('class-subjects.store');
        Route::put('/class-subjects/{classSubject}', [ClassSubjectController::class, 'update'])->name('class-subjects.update');
        Route::delete('/class-subjects/{classSubject}', [ClassSubjectController::class, 'destroy'])->name('class-subjects.destroy');
    });

    Route::prefix('students')->name('students.')->group(function () {
        Route::get('/', [StudentController::class, 'index'])->name('index');
        Route::post('/', [StudentController::class, 'store'])->name('store');
        Route::post('/promote', [StudentController::class, 'promote'])->name('promote');
        Route::get('/{student}', [StudentController::class, 'show'])->name('show');
        Route::put('/{student}', [StudentController::class, 'update'])->name('update');
        Route::delete('/{student}', [StudentController::class, 'destroy'])->name('destroy');
        Route::post('/{student}/allocate', [StudentController::class, 'allocate'])->name('allocate');
        Route::post('/{student}/transfer', [StudentController::class, 'transfer'])->name('transfer');
        Route::post('/{student}/documents', [StudentController::class, 'uploadDocument'])->name('documents.store');
        Route::get('/{student}/documents/{document}/download', [StudentController::class, 'downloadDocument'])->name('documents.download');
        Route::delete('/{student}/documents/{document}', [StudentController::class, 'deleteDocument'])->name('documents.destroy');
    });

    Route::prefix('teachers')->name('teachers.')->group(function () {
        Route::get('/', [TeacherController::class, 'index'])->name('index');
        Route::post('/', [TeacherController::class, 'store'])->name('store');
        Route::post('/class-teacher', [TeacherController::class, 'assignClassTeacher'])->name('class-teacher.store');
        Route::delete('/class-teacher/{classTeacher}', [TeacherController::class, 'removeClassTeacher'])->name('class-teacher.destroy');
        Route::get('/{teacher}', [TeacherController::class, 'show'])->name('show');
        Route::put('/{teacher}', [TeacherController::class, 'update'])->name('update');
        Route::delete('/{teacher}', [TeacherController::class, 'destroy'])->name('destroy');
        Route::post('/{teacher}/subjects', [TeacherController::class, 'assignSubject'])->name('subjects.store');
        Route::delete('/{teacher}/subjects/{assignment}', [TeacherController::class, 'removeSubjectAssignment'])->name('subjects.destroy');
        Route::post('/{teacher}/documents', [TeacherController::class, 'uploadDocument'])->name('documents.store');
        Route::get('/{teacher}/documents/{document}/download', [TeacherController::class, 'downloadDocument'])->name('documents.download');
        Route::delete('/{teacher}/documents/{document}', [TeacherController::class, 'deleteDocument'])->name('documents.destroy');
    });

    Route::prefix('fees')->name('fees.')->group(function () {
        Route::get('/categories', [FeeOversightController::class, 'categories'])->name('categories.index');
        Route::post('/categories', [FeeCategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{feeCategory}', [FeeCategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{feeCategory}', [FeeCategoryController::class, 'destroy'])->name('categories.destroy');
        Route::get('/overview', [FeeOversightController::class, 'overview'])->name('overview');
    });

    Route::prefix('timetables')->name('timetables.')->group(function () {
        Route::get('/periods', [PeriodController::class, 'index'])->name('periods.index');
        Route::post('/periods', [PeriodController::class, 'store'])->name('periods.store');
        Route::put('/periods/{period}', [PeriodController::class, 'update'])->name('periods.update');
        Route::delete('/periods/{period}', [PeriodController::class, 'destroy'])->name('periods.destroy');

        Route::get('/', [AdminTimetableController::class, 'index'])->name('index');
        Route::post('/', [AdminTimetableController::class, 'store'])->name('store');
        Route::delete('/{timetable}', [AdminTimetableController::class, 'destroy'])->name('destroy');
        Route::get('/teacher', [AdminTimetableController::class, 'teacherTimetable'])->name('teacher');
    });

    Route::prefix('attendance')->name('attendance.')->group(function () {
        Route::get('/students', [AdminAttendanceController::class, 'students'])->name('students');
        Route::post('/students', [AdminAttendanceController::class, 'storeStudents'])->name('students.store');
        Route::get('/teachers', [AdminAttendanceController::class, 'teachers'])->name('teachers');
        Route::post('/teachers', [AdminAttendanceController::class, 'storeTeachers'])->name('teachers.store');
        Route::get('/reports', [AdminAttendanceController::class, 'reports'])->name('reports');
    });

    Route::prefix('homework')->name('homework.')->group(function () {
        Route::get('/', [AdminHomeworkController::class, 'index'])->name('index');
        Route::get('/{homework}/attachment', [AdminHomeworkController::class, 'downloadAttachment'])->name('attachment');
    });

    Route::prefix('exams')->name('exams.')->group(function () {
        Route::get('/categories', [AdminExamController::class, 'categories'])->name('categories');
        Route::post('/categories', [AdminExamController::class, 'storeCategory'])->name('categories.store');
        Route::delete('/categories/{examCategory}', [AdminExamController::class, 'destroyCategory'])->name('categories.destroy');
        Route::post('/grades', [AdminExamController::class, 'storeGrade'])->name('grades.store');
        Route::delete('/grades/{gradeScale}', [AdminExamController::class, 'destroyGrade'])->name('grades.destroy');

        Route::get('/', [AdminExamController::class, 'index'])->name('index');
        Route::post('/', [AdminExamController::class, 'store'])->name('store');
        Route::get('/{examination}', [AdminExamController::class, 'show'])->name('show');
        Route::post('/{examination}/schedules', [AdminExamController::class, 'storeSchedule'])->name('schedules.store');
        Route::delete('/{examination}/schedules/{schedule}', [AdminExamController::class, 'destroySchedule'])->name('schedules.destroy');
        Route::post('/{examination}/schedules/{schedule}/approve', [AdminExamController::class, 'approveMarks'])->name('schedules.approve');
        Route::post('/{examination}/publish', [AdminExamController::class, 'publishResults'])->name('publish');
    });

    Route::get('/notifications', [AdminNotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications', [AdminNotificationController::class, 'store'])->name('notifications.store');
    Route::delete('/notifications/{notification}', [AdminNotificationController::class, 'destroy'])->name('notifications.destroy');

    Route::get('/reports', [AdminReportController::class, 'index'])->name('reports.index');

    Route::get('/settings', [AdminSettingController::class, 'index'])->name('settings.index');
    Route::post('/settings', [AdminSettingController::class, 'update'])->name('settings.update');
});

Route::prefix('accountant')->name('accountant.')->middleware('auth.accountant')->group(function () {
    Route::get('/fee-categories', [FeeCategoryController::class, 'index'])->name('fee-categories.index');
    Route::post('/fee-categories', [FeeCategoryController::class, 'store'])->name('fee-categories.store');
    Route::put('/fee-categories/{feeCategory}', [FeeCategoryController::class, 'update'])->name('fee-categories.update');
    Route::delete('/fee-categories/{feeCategory}', [FeeCategoryController::class, 'destroy'])->name('fee-categories.destroy');

    Route::get('/fee-structures', [FeeStructureController::class, 'index'])->name('fee-structures.index');
    Route::post('/fee-structures', [FeeStructureController::class, 'store'])->name('fee-structures.store');
    Route::put('/fee-structures/{feeStructure}', [FeeStructureController::class, 'update'])->name('fee-structures.update');
    Route::delete('/fee-structures/{feeStructure}', [FeeStructureController::class, 'destroy'])->name('fee-structures.destroy');

    Route::get('/student-fees', [StudentFeeController::class, 'index'])->name('student-fees.index');
    Route::post('/student-fees/assign', [StudentFeeController::class, 'assign'])->name('student-fees.assign');
    Route::post('/student-fees/collect', [StudentFeeController::class, 'collectPayment'])->name('student-fees.collect');
    Route::post('/student-fees/discount', [StudentFeeController::class, 'applyDiscount'])->name('student-fees.discount');
    Route::get('/payments/{payment}/receipt', [StudentFeeController::class, 'receipt'])->name('payments.receipt');

    Route::get('/expenses', [ExpenseController::class, 'index'])->name('expenses.index');
    Route::post('/expense-categories', [ExpenseController::class, 'storeCategory'])->name('expense-categories.store');
    Route::post('/expenses', [ExpenseController::class, 'store'])->name('expenses.store');
    Route::delete('/expenses/{expense}', [ExpenseController::class, 'destroy'])->name('expenses.destroy');

    Route::get('/reports', [FinancialReportController::class, 'index'])->name('reports.index');
});

Route::prefix('teacher')->name('teacher.')->middleware('auth.teacher')->group(function () {
    Route::get('/classes', [MyClassController::class, 'index'])->name('classes.index');
    Route::get('/students/{student}', [MyClassController::class, 'showStudent'])->name('students.show');
    Route::get('/timetable', [TeacherTimetableController::class, 'index'])->name('timetable.index');
    Route::get('/attendance', [TeacherAttendanceController::class, 'index'])->name('attendance.index');
    Route::post('/attendance', [TeacherAttendanceController::class, 'store'])->name('attendance.store');

    Route::prefix('homework')->name('homework.')->group(function () {
        Route::get('/', [TeacherHomeworkController::class, 'index'])->name('index');
        Route::post('/', [TeacherHomeworkController::class, 'store'])->name('store');
        Route::get('/{homework}', [TeacherHomeworkController::class, 'show'])->name('show');
        Route::delete('/{homework}', [TeacherHomeworkController::class, 'destroy'])->name('destroy');
        Route::post('/{homework}/submissions/{submission}/review', [TeacherHomeworkController::class, 'reviewSubmission'])->name('submissions.review');
        Route::get('/{homework}/submissions/{submission}/download', [TeacherHomeworkController::class, 'downloadSubmission'])->name('submissions.download');
    });

    Route::prefix('exams')->name('exams.')->group(function () {
        Route::get('/', [TeacherExamController::class, 'index'])->name('index');
        Route::get('/{schedule}/marks', [TeacherExamController::class, 'showMarks'])->name('marks.show');
        Route::post('/{schedule}/marks', [TeacherExamController::class, 'saveMarks'])->name('marks.save');
    });

    Route::get('/notifications', [TeacherNotificationController::class, 'index'])->name('notifications.index');
});

Route::prefix('student')->name('student.')->middleware('auth.student')->group(function () {
    Route::get('/profile', [StudentPortalController::class, 'profile'])->name('profile');
    Route::get('/documents/{document}/download', [StudentPortalController::class, 'downloadDocument'])->name('documents.download');
    Route::get('/academics', [StudentPortalController::class, 'academics'])->name('academics');
    Route::get('/fees', [StudentPortalController::class, 'fees'])->name('fees');
    Route::get('/fees/receipts/{payment}', [StudentPortalController::class, 'receipt'])->name('fees.receipt');

    Route::get('/timetable', [StudentTimetableController::class, 'index'])->name('timetable.index');
    Route::get('/attendance', [StudentAttendanceController::class, 'index'])->name('attendance.index');
    Route::get('/homework', [StudentHomeworkController::class, 'index'])->name('homework.index');
    Route::post('/homework/{homework}/submit', [StudentHomeworkController::class, 'submit'])->name('homework.submit');
    Route::get('/homework/{homework}/attachment', [StudentHomeworkController::class, 'downloadAttachment'])->name('homework.attachment');
    Route::get('/exams', [StudentExamController::class, 'index'])->name('exams.index');
    Route::get('/notifications', [StudentNotificationController::class, 'index'])->name('notifications.index');
});
