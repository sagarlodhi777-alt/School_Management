<?php

namespace App\Services\Reporting;

class ReportCatalog
{
    /**
     * Central registry of all SchoolOS reports, their categories, roles, columns, and filters.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function all(): array
    {
        return [
            // ── STUDENT REPORTS ──────────────────────────────────────────────
            'students.complete_list' => [
                'name' => 'Complete Student List',
                'category' => 'students',
                'roles' => ['admin', 'teacher'],
                'template' => 'student',
                'filters' => ['academic_year_id', 'school_class_id', 'section_id', 'gender', 'status', 'date_from', 'date_to', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'name' => 'Student Name',
                    'class_name' => 'Class',
                    'section_name' => 'Section',
                    'gender' => 'Gender',
                    'admission_date' => 'Admission Date',
                    'guardian_name' => 'Guardian',
                    'status' => 'Status',
                ],
            ],
            'students.class_wise' => [
                'name' => 'Class-wise Student List',
                'category' => 'students',
                'roles' => ['admin', 'teacher'],
                'template' => 'student',
                'filters' => ['academic_year_id', 'school_class_id', 'section_id', 'status', 'search'],
                'columns' => [
                    'class_name' => 'Class',
                    'section_name' => 'Section',
                    'admission_no' => 'Admission No',
                    'name' => 'Student Name',
                    'gender' => 'Gender',
                    'status' => 'Status',
                ],
            ],
            'students.gender_wise' => [
                'name' => 'Gender-wise Student Report',
                'category' => 'students',
                'roles' => ['admin', 'teacher'],
                'template' => 'student',
                'filters' => ['academic_year_id', 'school_class_id', 'gender', 'status'],
                'columns' => [
                    'gender' => 'Gender',
                    'total_students' => 'Total Students',
                    'active_students' => 'Active Students',
                ],
            ],
            'students.admissions' => [
                'name' => 'Student Admission Report',
                'category' => 'students',
                'roles' => ['admin'],
                'template' => 'student',
                'filters' => ['academic_year_id', 'school_class_id', 'date_from', 'date_to', 'gender', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'name' => 'Student Name',
                    'class_name' => 'Class',
                    'admission_date' => 'Admission Date',
                    'guardian_name' => 'Guardian',
                    'guardian_phone' => 'Guardian Phone',
                    'status' => 'Status',
                ],
            ],
            'students.transfers_leaving' => [
                'name' => 'Student Transfer & Leaving Report',
                'category' => 'students',
                'roles' => ['admin'],
                'template' => 'student',
                'filters' => ['academic_year_id', 'school_class_id', 'status', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'name' => 'Student Name',
                    'class_name' => 'Class',
                    'admission_date' => 'Admission Date',
                    'status' => 'Status',
                ],
            ],
            'students.fee_status' => [
                'name' => 'Student Fee Status Report',
                'category' => 'students',
                'roles' => ['admin', 'accountant', 'student', 'parent'],
                'template' => 'fee',
                'filters' => ['academic_year_id', 'school_class_id', 'student_id', 'status', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'total_billed' => 'Billed',
                    'discount_amount' => 'Discount',
                    'paid_amount' => 'Paid',
                    'balance_amount' => 'Balance',
                    'status' => 'Status',
                ],
            ],

            // ── ATTENDANCE REPORTS ───────────────────────────────────────────
            'attendance.daily' => [
                'name' => 'Daily Attendance Report',
                'category' => 'attendance',
                'roles' => ['admin', 'teacher', 'student', 'parent'],
                'template' => 'attendance',
                'filters' => ['academic_year_id', 'school_class_id', 'section_id', 'student_id', 'date_from', 'date_to', 'status', 'search'],
                'columns' => [
                    'attendance_date' => 'Date',
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'class_name' => 'Class',
                    'section_name' => 'Section',
                    'status' => 'Status',
                    'remarks' => 'Remarks',
                ],
            ],
            'attendance.percentage' => [
                'name' => 'Attendance Percentage & Summary Report',
                'category' => 'attendance',
                'roles' => ['admin', 'teacher', 'student', 'parent'],
                'template' => 'attendance',
                'filters' => ['academic_year_id', 'school_class_id', 'section_id', 'student_id', 'date_from', 'date_to', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'class_name' => 'Class',
                    'present_days' => 'Present',
                    'late_days' => 'Late',
                    'absent_days' => 'Absent',
                    'leave_days' => 'Leave',
                    'total_days' => 'Working Days',
                    'attendance_pct' => 'Attendance %',
                ],
            ],
            'attendance.absent_late' => [
                'name' => 'Absent & Late Arrival Report',
                'category' => 'attendance',
                'roles' => ['admin', 'teacher'],
                'template' => 'attendance',
                'filters' => ['academic_year_id', 'school_class_id', 'section_id', 'date_from', 'date_to', 'search'],
                'columns' => [
                    'attendance_date' => 'Date',
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'class_name' => 'Class',
                    'status' => 'Status',
                    'remarks' => 'Remarks',
                ],
            ],
            'attendance.staff' => [
                'name' => 'Staff Attendance Report',
                'category' => 'attendance',
                'roles' => ['admin'],
                'template' => 'attendance',
                'filters' => ['date_from', 'date_to', 'status', 'search'],
                'columns' => [
                    'attendance_date' => 'Date',
                    'employee_id' => 'Employee ID',
                    'staff_name' => 'Staff Name',
                    'department' => 'Department',
                    'status' => 'Status',
                    'remarks' => 'Remarks',
                ],
            ],

            // ── FINANCIAL & ACCOUNTANT REPORTS ───────────────────────────────
            'finance.fee_collection' => [
                'name' => 'Fee Collection Report (Daily / Monthly / Annual)',
                'category' => 'finance',
                'roles' => ['admin', 'accountant'],
                'template' => 'fee',
                'filters' => ['date_from', 'date_to', 'school_class_id', 'student_id', 'payment_method', 'search'],
                'columns' => [
                    'receipt_number' => 'Receipt No',
                    'payment_date' => 'Payment Date',
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'fee_title' => 'Fee Title',
                    'payment_method' => 'Method',
                    'amount' => 'Amount',
                ],
            ],
            'finance.pending_outstanding' => [
                'name' => 'Pending & Outstanding Fee Report',
                'category' => 'finance',
                'roles' => ['admin', 'accountant'],
                'template' => 'fee',
                'filters' => ['academic_year_id', 'school_class_id', 'student_id', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'title' => 'Fee Title',
                    'due_date' => 'Due Date',
                    'net_amount' => 'Net Payable',
                    'paid_amount' => 'Paid',
                    'balance_amount' => 'Outstanding',
                    'status' => 'Status',
                ],
            ],
            'finance.discounts' => [
                'name' => 'Fee Discount Report',
                'category' => 'finance',
                'roles' => ['admin', 'accountant'],
                'template' => 'fee',
                'filters' => ['date_from', 'date_to', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'title' => 'Discount Title',
                    'discount_type' => 'Type',
                    'amount' => 'Discount Amount',
                    'reason' => 'Reason',
                ],
            ],
            'finance.expenses' => [
                'name' => 'Expense Report',
                'category' => 'finance',
                'roles' => ['admin', 'accountant'],
                'template' => 'fee',
                'filters' => ['date_from', 'date_to', 'payment_method', 'search'],
                'columns' => [
                    'expense_date' => 'Date',
                    'category_name' => 'Category',
                    'title' => 'Title',
                    'payment_method' => 'Method',
                    'reference_no' => 'Reference',
                    'amount' => 'Amount',
                ],
            ],
            'finance.summary' => [
                'name' => 'Financial Summary (Income vs Expense)',
                'category' => 'finance',
                'roles' => ['admin', 'accountant'],
                'template' => 'fee',
                'filters' => ['date_from', 'date_to'],
                'columns' => [
                    'metric' => 'Financial Metric',
                    'amount' => 'Amount',
                    'notes' => 'Details',
                ],
            ],

            // ── EXAMINATION & RESULT REPORTS ─────────────────────────────────
            'examinations.schedule' => [
                'name' => 'Examination Schedule Report',
                'category' => 'examinations',
                'roles' => ['admin', 'teacher', 'student', 'parent'],
                'template' => 'marksheet',
                'filters' => ['academic_year_id', 'examination_id', 'school_class_id', 'search'],
                'columns' => [
                    'exam_name' => 'Examination',
                    'class_name' => 'Class',
                    'subject_name' => 'Subject',
                    'exam_date' => 'Exam Date',
                    'full_marks' => 'Full Marks',
                    'pass_marks' => 'Pass Marks',
                    'room_number' => 'Room',
                ],
            ],
            'examinations.results' => [
                'name' => 'Class-wise Examination Result & Marksheet Report',
                'category' => 'examinations',
                'roles' => ['admin', 'teacher', 'student', 'parent'],
                'template' => 'marksheet',
                'filters' => ['academic_year_id', 'examination_id', 'school_class_id', 'student_id', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'exam_name' => 'Examination',
                    'subject_name' => 'Subject',
                    'full_marks' => 'Full Marks',
                    'marks_obtained' => 'Marks Obtained',
                    'grade' => 'Grade',
                    'result_status' => 'Result',
                ],
            ],
            'examinations.toppers' => [
                'name' => 'Class & Subject Topper Report',
                'category' => 'examinations',
                'roles' => ['admin', 'teacher'],
                'template' => 'marksheet',
                'filters' => ['academic_year_id', 'examination_id', 'school_class_id'],
                'columns' => [
                    'rank' => 'Rank',
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'class_name' => 'Class',
                    'total_obtained' => 'Total Obtained',
                    'total_full' => 'Max Marks',
                    'percentage' => 'Percentage %',
                ],
            ],

            // ── TEACHER & STAFF REPORTS ──────────────────────────────────────
            'staff.directory' => [
                'name' => 'Complete Staff & Teacher Directory',
                'category' => 'staff',
                'roles' => ['admin'],
                'template' => 'staff',
                'filters' => ['status', 'gender', 'date_from', 'date_to', 'search'],
                'columns' => [
                    'employee_id' => 'Employee ID',
                    'full_name' => 'Full Name',
                    'staff_category' => 'Category',
                    'department' => 'Department',
                    'designation' => 'Designation',
                    'joining_date' => 'Joining Date',
                    'status' => 'Status',
                ],
            ],
            'staff.leaves' => [
                'name' => 'Staff Leave Report',
                'category' => 'staff',
                'roles' => ['admin'],
                'template' => 'staff',
                'filters' => ['date_from', 'date_to', 'status', 'search'],
                'columns' => [
                    'employee_id' => 'Employee ID',
                    'staff_name' => 'Staff Name',
                    'leave_type' => 'Leave Type',
                    'start_date' => 'Start Date',
                    'end_date' => 'End Date',
                    'total_days' => 'Days',
                    'status' => 'Status',
                ],
            ],
            'staff.payroll' => [
                'name' => 'Staff Payroll & Salary History Report',
                'category' => 'staff',
                'roles' => ['admin', 'accountant'],
                'template' => 'payroll',
                'filters' => ['status', 'search'],
                'columns' => [
                    'employee_id' => 'Employee ID',
                    'staff_name' => 'Staff Name',
                    'period' => 'Period',
                    'gross_salary' => 'Gross Salary',
                    'total_deductions' => 'Deductions',
                    'net_salary' => 'Net Salary',
                    'status' => 'Status',
                ],
            ],

            // ── TRANSPORT REPORTS ────────────────────────────────────────────
            'transport.allocations' => [
                'name' => 'Student Transport Allocation & Route Report',
                'category' => 'transport',
                'roles' => ['admin', 'accountant'],
                'template' => 'transport',
                'filters' => ['status', 'search'],
                'columns' => [
                    'admission_no' => 'Admission No',
                    'student_name' => 'Student',
                    'route_name' => 'Route',
                    'vehicle_number' => 'Vehicle',
                    'pickup_stop' => 'Pickup Stop',
                    'transport_fee_amount' => 'Monthly Fee',
                    'status' => 'Status',
                ],
            ],
            'transport.vehicles_expiry' => [
                'name' => 'Vehicle Inventory & Document Expiry Report',
                'category' => 'transport',
                'roles' => ['admin'],
                'template' => 'transport',
                'filters' => ['status', 'search'],
                'columns' => [
                    'vehicle_number' => 'Vehicle No',
                    'vehicle_type' => 'Type',
                    'seating_capacity' => 'Capacity',
                    'insurance_expiry_date' => 'Insurance Expiry',
                    'fitness_expiry_date' => 'Fitness Expiry',
                    'permit_expiry_date' => 'Permit Expiry',
                    'status' => 'Status',
                ],
            ],

            // ── LIBRARY REPORTS ──────────────────────────────────────────────
            'library.inventory' => [
                'name' => 'Complete Library Book Inventory',
                'category' => 'library',
                'roles' => ['admin', 'teacher', 'student'],
                'template' => 'library',
                'filters' => ['search'],
                'columns' => [
                    'isbn' => 'ISBN',
                    'title' => 'Book Title',
                    'category' => 'Category',
                    'total_copies' => 'Total Copies',
                    'available_copies' => 'Available Copies',
                    'issued_copies' => 'Issued Copies',
                ],
            ],
            'library.circulation' => [
                'name' => 'Library Issued, Overdue & Returned Books',
                'category' => 'library',
                'roles' => ['admin'],
                'template' => 'library',
                'filters' => ['status', 'date_from', 'date_to', 'search'],
                'columns' => [
                    'issue_number' => 'Issue No',
                    'book_title' => 'Book',
                    'membership_number' => 'Member No',
                    'member_type' => 'Member Type',
                    'issue_date' => 'Issue Date',
                    'due_date' => 'Due Date',
                    'status' => 'Status',
                ],
            ],
            'library.fines' => [
                'name' => 'Library Fine Collection & Outstanding Report',
                'category' => 'library',
                'roles' => ['admin', 'accountant'],
                'template' => 'library',
                'filters' => ['status', 'search'],
                'columns' => [
                    'membership_number' => 'Member No',
                    'book_title' => 'Book',
                    'fine_amount' => 'Total Fine',
                    'paid_amount' => 'Paid',
                    'balance_amount' => 'Outstanding',
                    'status' => 'Status',
                ],
            ],
        ];
    }

    /**
     * Filter catalog to reports permitted for a given guard role.
     *
     * @return array<string, array<string, mixed>>
     */
    public static function forRole(string $role): array
    {
        return array_filter(
            static::all(),
            fn (array $def) => in_array($role, $def['roles'], true)
        );
    }

    public static function find(string $key): ?array
    {
        return static::all()[$key] ?? null;
    }

    public static function canAccess(string $key, string $role): bool
    {
        $def = static::find($key);

        return $def !== null && in_array($role, $def['roles'], true);
    }
}
