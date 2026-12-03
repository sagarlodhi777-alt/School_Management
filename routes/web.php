<?php

use App\Http\Controllers\Accountant\ExpenseController;
use App\Http\Controllers\Accountant\FeeCategoryController;
use App\Http\Controllers\Accountant\FeeStructureController;
use App\Http\Controllers\Accountant\FinancialReportController;
use App\Http\Controllers\Accountant\LibraryFineController as AccountantLibraryFineController;
use App\Http\Controllers\Accountant\PayrollController as AccountantPayrollController;
use App\Http\Controllers\Accountant\StudentFeeController;
use App\Http\Controllers\Accountant\TransportFeeController as AccountantTransportFeeController;
use App\Http\Controllers\Admin\AcademicSessionController;
use App\Http\Controllers\Admin\AcademicYearController;
use App\Http\Controllers\Admin\AttendanceController as AdminAttendanceController;
use App\Http\Controllers\Admin\ClassSubjectController;
use App\Http\Controllers\Admin\ExamController as AdminExamController;
use App\Http\Controllers\Admin\FeeOversightController;
use App\Http\Controllers\Admin\HomeworkController as AdminHomeworkController;
use App\Http\Controllers\Admin\LibraryCatalogController;
use App\Http\Controllers\Admin\LibraryCirculationController;
use App\Http\Controllers\Admin\LibraryDashboardController;
use App\Http\Controllers\Admin\NotificationCenterController;
use App\Http\Controllers\Admin\NotificationController as AdminNotificationController;
use App\Http\Controllers\Admin\ParentController as AdminParentController;
use App\Http\Controllers\Admin\PeriodController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\ReportCenterController;
use App\Http\Controllers\Admin\SchoolClassController;
use App\Http\Controllers\Admin\SectionController;
use App\Http\Controllers\Admin\SettingController as AdminSettingController;
use App\Http\Controllers\Admin\SystemHealthController;
use App\Http\Controllers\Admin\TenantBrandingController;
use App\Http\Controllers\Public\SchoolRegistrationController;
use App\Http\Controllers\SuperAdmin\AuthController as SuperAdminAuthController;
use App\Http\Controllers\SuperAdmin\DashboardController as SuperAdminDashboardController;
use App\Http\Controllers\Webhook\BillingWebhookController;
use App\Http\Controllers\Admin\PayrollController as AdminPayrollController;
use App\Http\Controllers\Admin\StaffAttendanceController as AdminStaffAttendanceController;
use App\Http\Controllers\Admin\StaffController as AdminStaffController;
use App\Http\Controllers\Admin\StaffDashboardController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\Admin\SubjectController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\TimetableController as AdminTimetableController;
use App\Http\Controllers\Admin\TransportAllocationController;
use App\Http\Controllers\Admin\TransportDashboardController;
use App\Http\Controllers\Admin\TransportDriverController;
use App\Http\Controllers\Admin\TransportRouteController;
use App\Http\Controllers\Admin\TransportVehicleController;
use App\Http\Controllers\Auth\AccountantAuthController;
use App\Http\Controllers\Auth\AdminAuthController;
use App\Http\Controllers\Auth\ParentAuthController;
use App\Http\Controllers\Auth\StudentAuthController;
use App\Http\Controllers\Auth\TeacherAuthController;
use App\Http\Controllers\LeaveReviewController;
use App\Http\Controllers\PanelDashboardController;
use App\Http\Controllers\UserNotificationController;
use App\Http\Controllers\Parent\AcademicController as ParentAcademicController;
use App\Http\Controllers\Parent\ChildController as ParentChildController;
use App\Http\Controllers\Parent\CommunicationController as ParentCommunicationController;
use App\Http\Controllers\Parent\FeeController as ParentFeeController;
use App\Http\Controllers\Parent\LeaveRequestController as ParentLeaveRequestController;
use App\Http\Controllers\Parent\LibraryController as ParentLibraryController;
use App\Http\Controllers\Parent\TransportController as ParentTransportController;
use App\Http\Controllers\Student\AttendanceController as StudentAttendanceController;
use App\Http\Controllers\Student\ExamController as StudentExamController;
use App\Http\Controllers\Student\HomeworkController as StudentHomeworkController;
use App\Http\Controllers\Student\LibraryController as StudentLibraryController;
use App\Http\Controllers\Student\NotificationController as StudentNotificationController;
use App\Http\Controllers\Student\PortalController as StudentPortalController;
use App\Http\Controllers\Student\TimetableController as StudentTimetableController;
use App\Http\Controllers\Student\TransportController as StudentTransportController;
use App\Http\Controllers\Teacher\AttendanceController as TeacherAttendanceController;
use App\Http\Controllers\Teacher\ExamController as TeacherExamController;
use App\Http\Controllers\Teacher\HomeworkController as TeacherHomeworkController;
use App\Http\Controllers\Teacher\LibraryController as TeacherLibraryController;
use App\Http\Controllers\Teacher\MyClassController;
use App\Http\Controllers\Teacher\NotificationController as TeacherNotificationController;
use App\Http\Controllers\Teacher\ParentMessageController as TeacherParentMessageController;
use App\Http\Controllers\Teacher\StaffPortalController as TeacherStaffPortalController;
use App\Http\Controllers\Teacher\TimetableController as TeacherTimetableController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Welcome'))->name('home');

$panels = [
    'admin' => AdminAuthController::class,
    'teacher' => TeacherAuthController::class,
    'student' => StudentAuthController::class,
    'accountant' => AccountantAuthController::class,
    'parent' => ParentAuthController::class,
];

foreach ($panels as $panel => $controller) {
    Route::prefix($panel)->name("{$panel}.")->group(function () use ($panel, $controller) {
        Route::middleware("guest.{$panel}")->group(function () use ($controller) {
            Route::get('/login', [$controller, 'showLogin'])->name('login');
            Route::post('/login', [$controller, 'login'])->name('login.store');

            Route::get('/forgot-password', [$controller, 'showForgotPassword'])->name('password.request');
            Route::post('/forgot-password', [$controller, 'sendResetLink'])
                ->middleware('throttle:5,1')
                ->name('password.email');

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

    Route::prefix('transport')->name('transport.')->group(function () {
        Route::get('/', [TransportDashboardController::class, 'index'])->name('dashboard');
        Route::get('/vehicles', [TransportVehicleController::class, 'index'])->name('vehicles.index');
        Route::post('/vehicles', [TransportVehicleController::class, 'store'])->name('vehicles.store');
        Route::put('/vehicles/{vehicle}', [TransportVehicleController::class, 'update'])->name('vehicles.update');
        Route::delete('/vehicles/{vehicle}', [TransportVehicleController::class, 'destroy'])->name('vehicles.destroy');
        Route::post('/maintenances', [TransportVehicleController::class, 'storeMaintenance'])->name('maintenances.store');
        Route::put('/maintenances/{maintenance}', [TransportVehicleController::class, 'updateMaintenance'])->name('maintenances.update');

        Route::get('/drivers', [TransportDriverController::class, 'index'])->name('drivers.index');
        Route::post('/drivers', [TransportDriverController::class, 'store'])->name('drivers.store');
        Route::put('/drivers/{driver}', [TransportDriverController::class, 'update'])->name('drivers.update');
        Route::delete('/drivers/{driver}', [TransportDriverController::class, 'destroy'])->name('drivers.destroy');
        Route::post('/drivers/{driver}/documents', [TransportDriverController::class, 'uploadDocument'])->name('drivers.documents.store');
        Route::get('/driver-documents/{document}/download', [TransportDriverController::class, 'downloadDocument'])->name('drivers.documents.download');

        Route::get('/routes', [TransportRouteController::class, 'index'])->name('routes.index');
        Route::post('/routes', [TransportRouteController::class, 'store'])->name('routes.store');
        Route::put('/routes/{route}', [TransportRouteController::class, 'update'])->name('routes.update');
        Route::delete('/routes/{route}', [TransportRouteController::class, 'destroy'])->name('routes.destroy');
        Route::post('/routes/{route}/stops', [TransportRouteController::class, 'storeStop'])->name('routes.stops.store');
        Route::put('/stops/{stop}', [TransportRouteController::class, 'updateStop'])->name('stops.update');
        Route::delete('/stops/{stop}', [TransportRouteController::class, 'destroyStop'])->name('stops.destroy');

        Route::get('/allocations', [TransportAllocationController::class, 'index'])->name('allocations.index');
        Route::post('/allocations', [TransportAllocationController::class, 'store'])->name('allocations.store');
        Route::post('/allocations/{allocation}/deactivate', [TransportAllocationController::class, 'deactivate'])->name('allocations.deactivate');
        Route::post('/allocations/{allocation}/generate-fee', [TransportAllocationController::class, 'generateFee'])->name('allocations.generate-fee');
        Route::post('/fee-configs', [TransportAllocationController::class, 'storeFeeConfig'])->name('fee-configs.store');
        Route::get('/reports', [TransportAllocationController::class, 'reports'])->name('reports.index');
        Route::get('/reports/export-csv', [TransportAllocationController::class, 'exportCsv'])->name('reports.export-csv');
    });

    Route::prefix('staff')->name('staff.')->group(function () {
        Route::get('/dashboard', [StaffDashboardController::class, 'index'])->name('dashboard');
        Route::get('/', [AdminStaffController::class, 'index'])->name('index');
        Route::post('/', [AdminStaffController::class, 'store'])->name('store');
        Route::get('/{staff}', [AdminStaffController::class, 'show'])->whereNumber('staff')->name('show');
        Route::put('/{staff}', [AdminStaffController::class, 'update'])->whereNumber('staff')->name('update');
        Route::delete('/{staff}', [AdminStaffController::class, 'destroy'])->whereNumber('staff')->name('destroy');

        Route::post('/{staff}/documents', [AdminStaffController::class, 'uploadDocument'])->name('documents.store');
        Route::get('/documents/{document}/download', [AdminStaffController::class, 'downloadDocument'])->name('documents.download');
        Route::delete('/documents/{document}', [AdminStaffController::class, 'deleteDocument'])->name('documents.destroy');

        Route::post('/departments', [AdminStaffController::class, 'storeDepartment'])->name('departments.store');
        Route::delete('/departments/{department}', [AdminStaffController::class, 'destroyDepartment'])->name('departments.destroy');
        Route::post('/designations', [AdminStaffController::class, 'storeDesignation'])->name('designations.store');
        Route::delete('/designations/{designation}', [AdminStaffController::class, 'destroyDesignation'])->name('designations.destroy');

        Route::get('/attendance', [AdminStaffAttendanceController::class, 'index'])->name('attendance.index');
        Route::post('/attendance', [AdminStaffAttendanceController::class, 'store'])->name('attendance.store');
        Route::get('/leaves', [AdminStaffAttendanceController::class, 'leaveIndex'])->name('leaves.index');
        Route::post('/leave-types', [AdminStaffAttendanceController::class, 'storeLeaveType'])->name('leave-types.store');
        Route::post('/leaves', [AdminStaffAttendanceController::class, 'applyLeave'])->name('leaves.apply');
        Route::post('/leaves/{application}/approve', [AdminStaffAttendanceController::class, 'approveLeave'])->name('leaves.approve');
        Route::post('/leaves/{application}/reject', [AdminStaffAttendanceController::class, 'rejectLeave'])->name('leaves.reject');
    });

    Route::prefix('payroll')->name('payroll.')->group(function () {
        Route::get('/', [AdminPayrollController::class, 'index'])->name('index');
        Route::post('/components', [AdminPayrollController::class, 'storeComponent'])->name('components.store');
        Route::post('/structures/{staff}', [AdminPayrollController::class, 'saveSalaryStructure'])->name('structures.save');
        Route::post('/generate', [AdminPayrollController::class, 'generate'])->name('generate');
        Route::post('/{payroll}/approve', [AdminPayrollController::class, 'approve'])->name('approve');
        Route::post('/{payroll}/pay', [AdminPayrollController::class, 'recordPayment'])->name('pay');
        Route::get('/{payroll}/slip', [AdminPayrollController::class, 'salarySlip'])->name('slip');
        Route::get('/export-csv', [AdminPayrollController::class, 'exportCsv'])->name('export-csv');
    });

    Route::prefix('library')->name('library.')->group(function () {
        Route::get('/', [LibraryDashboardController::class, 'index'])->name('dashboard');
        Route::get('/settings', [LibraryDashboardController::class, 'settings'])->name('settings');
        Route::post('/settings', [LibraryDashboardController::class, 'updateSettings'])->name('settings.update');
        Route::get('/reports', [LibraryDashboardController::class, 'reports'])->name('reports');
        Route::get('/reports/export-csv', [LibraryDashboardController::class, 'exportCsv'])->name('reports.export-csv');

        Route::get('/books', [LibraryCatalogController::class, 'index'])->name('books.index');
        Route::post('/books', [LibraryCatalogController::class, 'storeBook'])->name('books.store');
        Route::put('/books/{book}', [LibraryCatalogController::class, 'updateBook'])->name('books.update');
        Route::delete('/books/{book}', [LibraryCatalogController::class, 'destroyBook'])->name('books.destroy');
        Route::post('/books/{book}/copies', [LibraryCatalogController::class, 'storeCopy'])->name('copies.store');
        Route::put('/copies/{copy}/condition', [LibraryCatalogController::class, 'updateCopyCondition'])->name('copies.condition');
        Route::delete('/copies/{copy}', [LibraryCatalogController::class, 'destroyCopy'])->name('copies.destroy');
        Route::post('/categories', [LibraryCatalogController::class, 'storeCategory'])->name('categories.store');
        Route::delete('/categories/{category}', [LibraryCatalogController::class, 'destroyCategory'])->name('categories.destroy');
        Route::post('/authors', [LibraryCatalogController::class, 'storeAuthor'])->name('authors.store');
        Route::post('/publishers', [LibraryCatalogController::class, 'storePublisher'])->name('publishers.store');

        Route::get('/members', [LibraryCirculationController::class, 'members'])->name('members.index');
        Route::post('/members', [LibraryCirculationController::class, 'storeMember'])->name('members.store');
        Route::put('/members/{membership}', [LibraryCirculationController::class, 'updateMemberStatus'])->name('members.update');

        Route::get('/circulation', [LibraryCirculationController::class, 'issues'])->name('circulation.index');
        Route::post('/issues', [LibraryCirculationController::class, 'issueBook'])->name('issues.store');
        Route::post('/issues/{issue}/return', [LibraryCirculationController::class, 'returnBook'])->name('issues.return');
        Route::post('/fines/{fine}/pay', [LibraryCirculationController::class, 'payFine'])->name('fines.pay');
        Route::post('/fines/{fine}/waive', [LibraryCirculationController::class, 'waiveFine'])->name('fines.waive');
        Route::post('/reservations/{reservation}/cancel', [LibraryCirculationController::class, 'cancelReservation'])->name('reservations.cancel');
    });

    Route::prefix('notification-center')->name('notification-center.')->group(function () {
        Route::get('/', [NotificationCenterController::class, 'dashboard'])->name('dashboard');
        Route::post('/broadcast', [NotificationCenterController::class, 'broadcast'])->name('broadcast');
        Route::post('/templates', [NotificationCenterController::class, 'storeTemplate'])->name('templates.store');
        Route::post('/templates/{template}/toggle', [NotificationCenterController::class, 'toggleTemplate'])->name('templates.toggle');
        Route::post('/providers/{channel}', [NotificationCenterController::class, 'updateProvider'])->name('providers.update');
        Route::post('/scheduled/{scheduled}/status', [NotificationCenterController::class, 'updateScheduledStatus'])->name('scheduled.status');
        Route::post('/logs/{log}/retry', [NotificationCenterController::class, 'retryDelivery'])->name('logs.retry');
    });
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
    Route::get('/transport-fees', [AccountantTransportFeeController::class, 'index'])->name('transport-fees.index');
    Route::post('/transport-fees/{allocation}/generate', [AccountantTransportFeeController::class, 'generate'])->name('transport-fees.generate');
    Route::get('/payroll', [AccountantPayrollController::class, 'index'])->name('payroll.index');
    Route::post('/payroll/{payroll}/pay', [AccountantPayrollController::class, 'recordPayment'])->name('payroll.pay');
    Route::get('/payroll/{payroll}/slip', [AccountantPayrollController::class, 'salarySlip'])->name('payroll.slip');
    Route::get('/library-fines', [AccountantLibraryFineController::class, 'index'])->name('library-fines.index');
    Route::post('/library-fines/{fine}/pay', [AccountantLibraryFineController::class, 'pay'])->name('library-fines.pay');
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
    Route::get('/leave-requests', [LeaveReviewController::class, 'indexForTeacher'])->name('leave-requests.index');
    Route::get('/leave-requests/{leaveRequest}/attachment', [LeaveReviewController::class, 'downloadAttachment'])->name('leave-requests.attachment');
    Route::post('/leave-requests/{leaveRequest}/review', [LeaveReviewController::class, 'reviewByTeacher'])->name('leave-requests.review');
    Route::get('/parent-messages', [TeacherParentMessageController::class, 'index'])->name('parent-messages.index');
    Route::post('/parent-messages/{message}/reply', [TeacherParentMessageController::class, 'reply'])->name('parent-messages.reply');
    Route::get('/my-hr', [TeacherStaffPortalController::class, 'index'])->name('my-hr.index');
    Route::post('/my-hr/leaves', [TeacherStaffPortalController::class, 'applyLeave'])->name('my-hr.leaves.apply');
    Route::get('/my-hr/payroll/{payroll}/slip', [TeacherStaffPortalController::class, 'salarySlip'])->name('my-hr.payroll.slip');
    Route::get('/library', [TeacherLibraryController::class, 'index'])->name('library.index');
    Route::post('/library/books/{book}/reserve', [TeacherLibraryController::class, 'reserve'])->name('library.reserve');
    Route::post('/library/reservations/{reservation}/cancel', [TeacherLibraryController::class, 'cancelReservation'])->name('library.cancel');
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
    Route::get('/transport', [StudentTransportController::class, 'index'])->name('transport.index');
    Route::get('/library', [StudentLibraryController::class, 'index'])->name('library.index');
    Route::post('/library/books/{book}/reserve', [StudentLibraryController::class, 'reserve'])->name('library.reserve');
    Route::post('/library/reservations/{reservation}/cancel', [StudentLibraryController::class, 'cancelReservation'])->name('library.cancel');
});

Route::middleware('auth.admin')->prefix('admin')->name('admin.')->group(function () {
    Route::get('/leave-requests', [LeaveReviewController::class, 'indexForAdmin'])->name('leave-requests.index');
    Route::get('/leave-requests/{leaveRequest}/attachment', [LeaveReviewController::class, 'downloadAttachment'])->name('leave-requests.attachment');
    Route::post('/leave-requests/{leaveRequest}/review', [LeaveReviewController::class, 'reviewByAdmin'])->name('leave-requests.review');

    Route::get('/parents', [AdminParentController::class, 'index'])->name('parents.index');
    Route::post('/parents', [AdminParentController::class, 'store'])->name('parents.store');
    Route::post('/parents/{parent}/link-student', [AdminParentController::class, 'linkStudent'])->name('parents.link');
    Route::delete('/parents/{parent}/unlink-student/{student}', [AdminParentController::class, 'unlinkStudent'])->name('parents.unlink');
    Route::post('/parents/{parent}/toggle-status', [AdminParentController::class, 'toggleStatus'])->name('parents.toggle-status');
});

Route::prefix('parent')->name('parent.')->middleware('auth.parent')->group(function () {
    Route::get('/children', [ParentChildController::class, 'index'])->name('children.index');
    Route::get('/profile/{student?}', [ParentChildController::class, 'show'])->name('profile');
    Route::get('/documents/{document}/download', [ParentChildController::class, 'downloadDocument'])->name('documents.download');

    Route::get('/attendance', [ParentAcademicController::class, 'attendance'])->name('attendance.index');
    Route::get('/exams', [ParentAcademicController::class, 'exams'])->name('exams.index');
    Route::get('/report-cards/{examination}', [ParentAcademicController::class, 'reportCard'])->name('report-cards.show');
    Route::get('/homework', [ParentAcademicController::class, 'homework'])->name('homework.index');
    Route::get('/homework/{homework}/attachment', [ParentAcademicController::class, 'downloadHomeworkAttachment'])->name('homework.attachment');
    Route::get('/timetable', [ParentAcademicController::class, 'timetable'])->name('timetable.index');

    Route::get('/fees', [ParentFeeController::class, 'index'])->name('fees.index');
    Route::get('/fees/receipts/{payment}', [ParentFeeController::class, 'receipt'])->name('fees.receipt');

    Route::get('/leave-requests', [ParentLeaveRequestController::class, 'index'])->name('leave-requests.index');
    Route::post('/leave-requests', [ParentLeaveRequestController::class, 'store'])->name('leave-requests.store');
    Route::post('/leave-requests/{leaveRequest}/cancel', [ParentLeaveRequestController::class, 'cancel'])->name('leave-requests.cancel');
    Route::get('/leave-requests/{leaveRequest}/attachment', [ParentLeaveRequestController::class, 'downloadAttachment'])->name('leave-requests.attachment');

    Route::get('/notifications', [ParentCommunicationController::class, 'notifications'])->name('notifications.index');
    Route::post('/notifications/{notification}/read', [ParentCommunicationController::class, 'markNotificationRead'])->name('notifications.read');
    Route::post('/notifications/read-all', [ParentCommunicationController::class, 'markAllNotificationsRead'])->name('notifications.read-all');

    Route::get('/messages', [ParentCommunicationController::class, 'messages'])->name('messages.index');
    Route::post('/messages', [ParentCommunicationController::class, 'storeMessage'])->name('messages.store');

    Route::get('/events', [ParentCommunicationController::class, 'events'])->name('events.index');
    Route::get('/transport', [ParentTransportController::class, 'index'])->name('transport.index');
    Route::get('/library', [ParentLibraryController::class, 'index'])->name('library.index');
});

Route::prefix('notifications')->name('user-notifications.')->group(function () {
    Route::get('/inbox', [UserNotificationController::class, 'inbox'])->name('inbox');
    Route::post('/{notification}/read', [UserNotificationController::class, 'markRead'])->name('read');
    Route::post('/{notification}/unread', [UserNotificationController::class, 'markUnread'])->name('unread');
    Route::post('/read-all', [UserNotificationController::class, 'markAllRead'])->name('read-all');
    Route::delete('/{notification}', [UserNotificationController::class, 'destroy'])->name('destroy');
    Route::post('/preferences', [UserNotificationController::class, 'savePreference'])->name('preferences.save');
});

Route::prefix('reports')->name('reports-center.')->group(function () {
    Route::get('/center', [ReportCenterController::class, 'index'])->name('index');
    Route::post('/generate', [ReportCenterController::class, 'generate'])->middleware('throttle:30,1')->name('generate');
    Route::get('/history/{report}/download', [ReportCenterController::class, 'download'])->middleware('throttle:30,1')->name('history.download');
    Route::delete('/history/{report}', [ReportCenterController::class, 'destroyHistory'])->name('history.destroy');
});

Route::prefix('admin/reports')->middleware('auth.admin')->name('admin.reports-center.')->group(function () {
    Route::post('/schedules', [ReportCenterController::class, 'storeSchedule'])->name('schedules.store');
    Route::post('/schedules/{schedule}/toggle', [ReportCenterController::class, 'toggleSchedule'])->name('schedules.toggle');
    Route::post('/retention', [ReportCenterController::class, 'updateRetention'])->name('retention.update');
});

Route::prefix('admin/system-health')->middleware('auth.admin')->name('admin.system-health.')->group(function () {
    Route::get('/', [SystemHealthController::class, 'index'])->name('index');
    Route::post('/backup', [SystemHealthController::class, 'createBackup'])->name('backup.create');
    Route::get('/backups/{backup}/download', [SystemHealthController::class, 'downloadBackup'])->name('backup.download');
});

Route::prefix('admin/tenant-settings')->middleware('auth.admin')->name('admin.tenant-settings.')->group(function () {
    Route::get('/', [TenantBrandingController::class, 'index'])->name('index');
    Route::post('/branding', [TenantBrandingController::class, 'updateBranding'])->name('branding.update');
    Route::post('/support', [TenantBrandingController::class, 'storeTicket'])->name('support.store');
});

Route::get('/register-school', [SchoolRegistrationController::class, 'show'])->name('register-school.show');
Route::post('/register-school', [SchoolRegistrationController::class, 'store'])->middleware('throttle:10,1')->name('register-school.store');

Route::post('/webhooks/razorpay', [BillingWebhookController::class, 'handleRazorpay'])
    ->withoutMiddleware([\Illuminate\Foundation\Http\Middleware\PreventRequestForgery::class])
    ->name('webhooks.razorpay');

Route::prefix('super-admin')->name('super-admin.')->group(function () {
    Route::middleware('guest.super_admin')->group(function () {
        Route::get('/login', [SuperAdminAuthController::class, 'showLogin'])->name('login');
        Route::post('/login', [SuperAdminAuthController::class, 'login'])->middleware('throttle:5,1')->name('login.attempt');
    });

    Route::middleware('auth.super_admin')->group(function () {
        Route::post('/logout', [SuperAdminAuthController::class, 'logout'])->name('logout');
        Route::get('/dashboard', [SuperAdminDashboardController::class, 'index'])->name('dashboard');
        Route::post('/tenants/{tenant}/status', [SuperAdminDashboardController::class, 'updateTenantStatus'])->name('tenants.status');
        Route::post('/tenants/{tenant}/subscription', [SuperAdminDashboardController::class, 'assignSubscription'])->name('tenants.subscription');
        Route::post('/plans', [SuperAdminDashboardController::class, 'storePlan'])->name('plans.store');
        Route::post('/tickets/{ticket}/reply', [SuperAdminDashboardController::class, 'replyTicket'])->name('tickets.reply');
    });
});
