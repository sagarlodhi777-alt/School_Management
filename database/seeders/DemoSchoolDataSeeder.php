<?php

namespace Database\Seeders;

use App\Models\AcademicSession;
use App\Models\AcademicYear;
use App\Models\Accountant;
use App\Models\Admin;
use App\Models\ClassSubject;
use App\Models\ClassTeacher;
use App\Models\FeeCategory;
use App\Models\FeePayment;
use App\Models\FeeStructure;
use App\Models\ParentAccount;
use App\Models\Period;
use App\Models\SchoolClass;
use App\Models\Section;
use App\Models\Student;
use App\Models\StudentEnrollment;
use App\Models\StudentFee;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubjectAssignment;
use App\Models\Tenant;
use App\Models\Timetable;
use Illuminate\Database\Seeder;

class DemoSchoolDataSeeder extends Seeder
{
    public function run(): void
    {
        $tenantId = Tenant::query()->value('id') ?? 1;

        Admin::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'System Administrator',
                'password' => '123456',
                'status' => 'active',
                'role_title' => 'Super Admin',
                'tenant_id' => $tenantId,
            ],
        );

        $accountant = Accountant::updateOrCreate(
            ['email' => 'accountant@gmail.com'],
            [
                'name' => 'Chief Accountant',
                'password' => '123456',
                'status' => 'active',
                'employee_id' => 'ACC-1001',
                'designation' => 'Senior Accountant',
                'tenant_id' => $tenantId,
            ],
        );

        // 1. Academic Year & Session
        AcademicYear::query()->where('name', '!=', '2026-2027')->update(['is_current' => false]);
        $year = AcademicYear::updateOrCreate(
            ['name' => '2026-2027'],
            [
                'start_date' => '2026-04-01',
                'end_date' => '2027-03-31',
                'is_current' => true,
                'status' => 'active',
                'tenant_id' => $tenantId,
            ],
        );

        AcademicSession::updateOrCreate(
            ['academic_year_id' => $year->id, 'name' => 'Annual Session 2026-27'],
            [
                'start_date' => '2026-04-01',
                'end_date' => '2027-03-31',
                'is_current' => true,
                'status' => 'active',
            ],
        );

        // 2. Subjects
        $subjectDefs = [
            ['code' => 'ENG', 'name' => 'English', 'type' => 'theory'],
            ['code' => 'HIN', 'name' => 'Hindi', 'type' => 'theory'],
            ['code' => 'MATH', 'name' => 'Mathematics', 'type' => 'theory'],
            ['code' => 'EVS', 'name' => 'Environmental Studies', 'type' => 'theory'],
            ['code' => 'GK', 'name' => 'General Knowledge', 'type' => 'theory'],
            ['code' => 'ART', 'name' => 'Drawing & Craft', 'type' => 'practical'],
            ['code' => 'SCI', 'name' => 'Science', 'type' => 'theory'],
            ['code' => 'SST', 'name' => 'Social Studies', 'type' => 'theory'],
            ['code' => 'CS', 'name' => 'Computer Science', 'type' => 'practical'],
            ['code' => 'PHY', 'name' => 'Physics', 'type' => 'theory'],
            ['code' => 'CHEM', 'name' => 'Chemistry', 'type' => 'theory'],
            ['code' => 'BIO', 'name' => 'Biology', 'type' => 'theory'],
        ];

        $subjects = [];
        foreach ($subjectDefs as $def) {
            $subjects[$def['code']] = Subject::updateOrCreate(
                ['code' => $def['code']],
                [
                    'name' => $def['name'],
                    'type' => $def['type'],
                    'status' => 'active',
                    'tenant_id' => $tenantId,
                ],
            );
        }

        // 3. Teachers
        $teacherDefs = [
            ['email' => 'teacher@gmail.com', 'name' => 'Faculty Teacher', 'emp' => 'TCH-1001', 'dept' => 'Mathematics'],
            ['email' => 'anita.sharma@gmail.com', 'name' => 'Anita Sharma', 'emp' => 'TCH-1002', 'dept' => 'English'],
            ['email' => 'rajesh.verma@gmail.com', 'name' => 'Rajesh Verma', 'emp' => 'TCH-1003', 'dept' => 'Science'],
            ['email' => 'priya.nair@gmail.com', 'name' => 'Priya Nair', 'emp' => 'TCH-1004', 'dept' => 'Hindi & Humanities'],
            ['email' => 'vikram.singh@gmail.com', 'name' => 'Vikram Singh', 'emp' => 'TCH-1005', 'dept' => 'Computer Science'],
            ['email' => 'meera.iyer@gmail.com', 'name' => 'Meera Iyer', 'emp' => 'TCH-1006', 'dept' => 'Early Childhood'],
        ];

        $teachers = [];
        foreach ($teacherDefs as $t) {
            $teachers[] = Teacher::updateOrCreate(
                ['email' => $t['email']],
                [
                    'name' => $t['name'],
                    'password' => '123456',
                    'status' => 'active',
                    'employee_id' => $t['emp'],
                    'department' => $t['dept'],
                    'joining_date' => '2024-04-01',
                    'tenant_id' => $tenantId,
                ],
            );
        }

        $subjectTeacherMap = [
            'ENG' => $teachers[1]->id,
            'HIN' => $teachers[3]->id,
            'MATH' => $teachers[0]->id,
            'EVS' => $teachers[2]->id,
            'GK' => $teachers[5]->id,
            'ART' => $teachers[5]->id,
            'SCI' => $teachers[2]->id,
            'SST' => $teachers[3]->id,
            'CS' => $teachers[4]->id,
            'PHY' => $teachers[2]->id,
            'CHEM' => $teachers[2]->id,
            'BIO' => $teachers[2]->id,
        ];

        // 4. Classes Nursery -> Class 12 (each with Section A only)
        $classDefs = [
            ['name' => 'Nursery', 'code' => 'NUR', 'level' => 1, 'tier' => 'pre'],
            ['name' => 'LKG', 'code' => 'LKG', 'level' => 2, 'tier' => 'pre'],
            ['name' => 'UKG', 'code' => 'UKG', 'level' => 3, 'tier' => 'pre'],
        ];
        for ($i = 1; $i <= 12; $i++) {
            $tier = $i <= 5 ? 'primary' : ($i <= 10 ? 'middle' : 'senior');
            $classDefs[] = [
                'name' => "Class {$i}",
                'code' => "CLS-{$i}",
                'level' => $i + 3,
                'tier' => $tier,
            ];
        }

        $tierSubjects = [
            'pre' => ['ENG', 'HIN', 'MATH', 'ART', 'GK'],
            'primary' => ['ENG', 'HIN', 'MATH', 'EVS', 'CS', 'GK'],
            'middle' => ['ENG', 'HIN', 'MATH', 'SCI', 'SST', 'CS'],
            'senior' => ['ENG', 'MATH', 'PHY', 'CHEM', 'BIO', 'CS'],
        ];

        $tierPeriods = [
            'pre' => [
                ['name' => 'Period 1', 'start' => '08:30', 'end' => '09:10', 'break' => false, 'order' => 1],
                ['name' => 'Period 2', 'start' => '09:10', 'end' => '09:50', 'break' => false, 'order' => 2],
                ['name' => 'Snack Break', 'start' => '09:50', 'end' => '10:15', 'break' => true, 'order' => 3],
                ['name' => 'Period 3', 'start' => '10:15', 'end' => '10:55', 'break' => false, 'order' => 4],
                ['name' => 'Period 4', 'start' => '10:55', 'end' => '11:35', 'break' => false, 'order' => 5],
            ],
            'primary' => [
                ['name' => 'Period 1', 'start' => '08:00', 'end' => '08:45', 'break' => false, 'order' => 1],
                ['name' => 'Period 2', 'start' => '08:45', 'end' => '09:30', 'break' => false, 'order' => 2],
                ['name' => 'Period 3', 'start' => '09:30', 'end' => '10:15', 'break' => false, 'order' => 3],
                ['name' => 'Lunch Break', 'start' => '10:15', 'end' => '10:45', 'break' => true, 'order' => 4],
                ['name' => 'Period 4', 'start' => '10:45', 'end' => '11:30', 'break' => false, 'order' => 5],
                ['name' => 'Period 5', 'start' => '11:30', 'end' => '12:15', 'break' => false, 'order' => 6],
            ],
            'middle' => [
                ['name' => 'Period 1', 'start' => '08:00', 'end' => '08:45', 'break' => false, 'order' => 1],
                ['name' => 'Period 2', 'start' => '08:45', 'end' => '09:30', 'break' => false, 'order' => 2],
                ['name' => 'Period 3', 'start' => '09:30', 'end' => '10:15', 'break' => false, 'order' => 3],
                ['name' => 'Recess Break', 'start' => '10:15', 'end' => '10:40', 'break' => true, 'order' => 4],
                ['name' => 'Period 4', 'start' => '10:40', 'end' => '11:25', 'break' => false, 'order' => 5],
                ['name' => 'Period 5', 'start' => '11:25', 'end' => '12:10', 'break' => false, 'order' => 6],
                ['name' => 'Period 6', 'start' => '12:10', 'end' => '12:55', 'break' => false, 'order' => 7],
            ],
            'senior' => [
                ['name' => 'Period 1', 'start' => '07:45', 'end' => '08:35', 'break' => false, 'order' => 1],
                ['name' => 'Period 2', 'start' => '08:35', 'end' => '09:25', 'break' => false, 'order' => 2],
                ['name' => 'Period 3', 'start' => '09:25', 'end' => '10:15', 'break' => false, 'order' => 3],
                ['name' => 'Lunch Break', 'start' => '10:15', 'end' => '10:45', 'break' => true, 'order' => 4],
                ['name' => 'Period 4', 'start' => '10:45', 'end' => '11:35', 'break' => false, 'order' => 5],
                ['name' => 'Period 5', 'start' => '11:35', 'end' => '12:25', 'break' => false, 'order' => 6],
                ['name' => 'Period 6', 'start' => '12:25', 'end' => '13:15', 'break' => false, 'order' => 7],
            ],
        ];

        // 5. Fee Categories
        $tuitionCat = FeeCategory::updateOrCreate(
            ['code' => 'TUITION'],
            ['name' => 'Tuition Fee', 'description' => 'Monthly academic tuition fee', 'status' => 'active', 'tenant_id' => $tenantId],
        );
        $examCat = FeeCategory::updateOrCreate(
            ['code' => 'EXAM'],
            ['name' => 'Examination Fee', 'description' => 'Term and annual examination fee', 'status' => 'active', 'tenant_id' => $tenantId],
        );

        $studentCounter = 1;
        $demoStudent10 = null;
        $demoStudent5 = null;

        foreach ($classDefs as $idx => $cDef) {
            $class = SchoolClass::updateOrCreate(
                ['code' => $cDef['code']],
                [
                    'name' => $cDef['name'],
                    'numeric_level' => $cDef['level'],
                    'description' => "{$cDef['name']} academic curriculum",
                    'status' => 'active',
                    'tenant_id' => $tenantId,
                ],
            );

            $section = Section::updateOrCreate(
                ['school_class_id' => $class->id, 'name' => 'A'],
                [
                    'capacity' => $cDef['tier'] === 'pre' ? 35 : 40,
                    'room_number' => (string) (101 + $idx),
                    'status' => 'active',
                    'tenant_id' => $tenantId,
                ],
            );

            // Class Teacher for Section A
            $classTeacher = $cDef['code'] === 'CLS-10'
                ? $teachers[0]
                : $teachers[$idx % count($teachers)];

            ClassTeacher::updateOrCreate(
                [
                    'academic_year_id' => $year->id,
                    'school_class_id' => $class->id,
                    'section_id' => $section->id,
                ],
                [
                    'teacher_id' => $classTeacher->id,
                    'status' => 'active',
                ],
            );

            // Map Class Subjects + Teacher Subject Assignments
            $mappedCodes = $tierSubjects[$cDef['tier']];
            foreach ($mappedCodes as $code) {
                $subject = $subjects[$code];
                ClassSubject::updateOrCreate(
                    [
                        'academic_year_id' => $year->id,
                        'school_class_id' => $class->id,
                        'subject_id' => $subject->id,
                    ],
                    [
                        'is_compulsory' => true,
                        'weekly_periods' => 5,
                        'full_marks' => 100,
                        'pass_marks' => 33,
                        'status' => 'active',
                    ],
                );

                TeacherSubjectAssignment::updateOrCreate(
                    [
                        'academic_year_id' => $year->id,
                        'teacher_id' => $subjectTeacherMap[$code],
                        'school_class_id' => $class->id,
                        'section_id' => $section->id,
                        'subject_id' => $subject->id,
                    ],
                    ['status' => 'active'],
                );
            }

            // Class-specific Periods & Breaks
            $classPeriods = [];
            foreach ($tierPeriods[$cDef['tier']] as $pDef) {
                $classPeriods[] = Period::updateOrCreate(
                    ['school_class_id' => $class->id, 'name' => $pDef['name']],
                    [
                        'start_time' => $pDef['start'],
                        'end_time' => $pDef['end'],
                        'is_break' => $pDef['break'],
                        'sort_order' => $pDef['order'],
                        'status' => 'active',
                    ],
                );
            }

            // Sample Timetable Slots on Monday & Tuesday (only lecture periods)
            $lecturePeriods = array_values(array_filter($classPeriods, fn ($p) => ! $p->is_break));
            foreach (['monday', 'tuesday'] as $dayOffset => $day) {
                foreach ($lecturePeriods as $pIndex => $period) {
                    $code = $mappedCodes[($pIndex + $dayOffset) % count($mappedCodes)];
                    $teacherId = $subjectTeacherMap[$code];

                    $teacherBusy = Timetable::query()
                        ->where('academic_year_id', $year->id)
                        ->where('teacher_id', $teacherId)
                        ->where('day_of_week', $day)
                        ->where('period_id', $period->id)
                        ->exists();

                    if (! $teacherBusy) {
                        Timetable::updateOrCreate(
                            [
                                'academic_year_id' => $year->id,
                                'school_class_id' => $class->id,
                                'section_id' => $section->id,
                                'day_of_week' => $day,
                                'period_id' => $period->id,
                            ],
                            [
                                'subject_id' => $subjects[$code]->id,
                                'teacher_id' => $teacherId,
                                'room_number' => $section->room_number,
                                'status' => 'active',
                            ],
                        );
                    }
                }
            }

            // Fee Structure for this Class
            $tuitionAmount = 2500 + ($idx * 150);
            $tuitionStructure = FeeStructure::updateOrCreate(
                [
                    'academic_year_id' => $year->id,
                    'school_class_id' => $class->id,
                    'fee_category_id' => $tuitionCat->id,
                    'name' => "{$cDef['name']} Tuition Fee (Monthly)",
                ],
                [
                    'amount' => $tuitionAmount,
                    'frequency' => 'monthly',
                    'due_date' => '2026-12-10',
                    'status' => 'active',
                ],
            );

            FeeStructure::updateOrCreate(
                [
                    'academic_year_id' => $year->id,
                    'school_class_id' => $class->id,
                    'fee_category_id' => $examCat->id,
                    'name' => "{$cDef['name']} Annual Exam Fee",
                ],
                [
                    'amount' => 1200,
                    'frequency' => 'annual',
                    'due_date' => '2026-12-20',
                    'status' => 'active',
                ],
            );

            // 2 Students per Class (enrolled in Section A)
            for ($sNum = 1; $sNum <= 2; $sNum++) {
                $isMainDemo = ($cDef['code'] === 'CLS-10' && $sNum === 1);
                $email = $isMainDemo
                    ? 'student1@gmail.com'
                    : strtolower($cDef['code']) . ".student{$sNum}@gmail.com";
                $admNo = sprintf('STU-2026-%03d', $studentCounter);
                $regNo = sprintf('REG-2026-%03d', $studentCounter);

                $student = Student::updateOrCreate(
                    ['email' => $email],
                    [
                        'name' => $isMainDemo ? 'Aarav Sharma' : "{$cDef['name']} Student {$sNum}",
                        'password' => '123456',
                        'status' => 'active',
                        'admission_no' => $admNo,
                        'registration_number' => $regNo,
                        'gender' => $sNum === 1 ? 'male' : 'female',
                        'admission_date' => '2026-04-01',
                        'guardian_name' => $isMainDemo ? 'Ramesh Sharma' : "Guardian {$studentCounter}",
                        'guardian_phone' => '+91 9876543210',
                        'guardian_relation' => 'Father',
                        'tenant_id' => $tenantId,
                    ],
                );

                StudentEnrollment::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'academic_year_id' => $year->id,
                    ],
                    [
                        'school_class_id' => $class->id,
                        'section_id' => $section->id,
                        'roll_number' => (string) $sNum,
                        'status' => 'enrolled',
                        'enrolled_at' => '2026-04-01',
                        'tenant_id' => $tenantId,
                    ],
                );

                if ($isMainDemo) {
                    $demoStudent10 = $student;
                }
                if ($cDef['code'] === 'CLS-5' && $sNum === 1) {
                    $demoStudent5 = $student;
                }

                // Assign Tuition Fee to first student of each class for testing Fee Overview
                if ($sNum === 1) {
                    $fee = StudentFee::updateOrCreate(
                        [
                            'student_id' => $student->id,
                            'academic_year_id' => $year->id,
                            'fee_structure_id' => $tuitionStructure->id,
                            'billing_period' => '2026-12',
                        ],
                        [
                            'fee_category_id' => $tuitionCat->id,
                            'title' => "{$cDef['name']} Tuition Fee - Dec 2026",
                            'total_amount' => $tuitionAmount,
                            'discount_amount' => 0,
                            'paid_amount' => $isMainDemo ? $tuitionAmount : 0,
                            'due_date' => '2026-12-10',
                            'status' => $isMainDemo ? 'paid' : 'pending',
                            'tenant_id' => $tenantId,
                        ],
                    );

                    if ($isMainDemo) {
                        FeePayment::firstOrCreate(
                            [
                                'student_fee_id' => $fee->id,
                                'student_id' => $student->id,
                            ],
                            [
                                'receipt_number' => 'RCP-2026-0001',
                                'amount' => $tuitionAmount,
                                'payment_date' => '2026-12-01',
                                'payment_method' => 'upi',
                                'collected_by_accountant_id' => $accountant->id,
                                'tenant_id' => $tenantId,
                            ],
                        );
                    }
                }

                $studentCounter++;
            }
        }

        // 6. Demo Parent linked to Class 10 & Class 5 students
        $parent = ParentAccount::updateOrCreate(
            ['email' => 'parent@gmail.com'],
            [
                'name' => 'Ramesh Sharma',
                'password' => '123456',
                'status' => 'active',
                'phone' => '+91 9876543210',
                'occupation' => 'Engineer',
            ],
        );

        foreach (array_filter([$demoStudent10, $demoStudent5]) as $idx => $child) {
            $parent->children()->syncWithoutDetaching([
                $child->id => [
                    'relation' => 'father',
                    'is_primary' => $idx === 0,
                    'can_view_academics' => true,
                    'can_view_fees' => true,
                    'can_apply_leave' => true,
                ],
            ]);
        }
    }
}
