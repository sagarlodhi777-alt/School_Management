<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\StudentEnrollment;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class MyClassController extends Controller
{
    public function index(): Response
    {
        $teacher = Auth::guard('teacher')->user();

        $subjectAssignments = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'section:id,name',
                'subject:id,name,code',
            ])
            ->get();

        $classTeacherAssignments = $teacher->classTeacherAssignments()
            ->where('status', 'active')
            ->with([
                'academicYear:id,name,is_current',
                'schoolClass:id,name,code',
                'section:id,name',
            ])
            ->get();

        $sectionPairs = $subjectAssignments
            ->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id])
            ->merge($classTeacherAssignments->map(fn ($a) => [$a->academic_year_id, $a->school_class_id, $a->section_id]))
            ->unique(fn ($p) => implode('-', $p))
            ->values();

        $enrollments = collect();

        if ($sectionPairs->isNotEmpty()) {
            $enrollments = StudentEnrollment::query()
                ->where('status', 'enrolled')
                ->where(function ($query) use ($sectionPairs) {
                    foreach ($sectionPairs as [$yearId, $classId, $sectionId]) {
                        $query->orWhere(function ($q) use ($yearId, $classId, $sectionId) {
                            $q->where('academic_year_id', $yearId)
                                ->where('school_class_id', $classId)
                                ->where('section_id', $sectionId);
                        });
                    }
                })
                ->with([
                    'student:id,name,email,admission_no,registration_number,phone,gender,status',
                    'academicYear:id,name',
                    'schoolClass:id,name,code',
                    'section:id,name',
                ])
                ->orderBy('school_class_id')
                ->orderBy('section_id')
                ->orderBy('roll_number')
                ->get();
        }

        return Inertia::render('Teacher/MyClasses', [
            'subjectAssignments' => $subjectAssignments,
            'classTeacherAssignments' => $classTeacherAssignments,
            'enrollments' => $enrollments,
        ]);
    }

    public function showStudent(Student $student): Response
    {
        $teacher = Auth::guard('teacher')->user();

        $allowedPairs = $teacher->subjectAssignments()
            ->where('status', 'active')
            ->get(['academic_year_id', 'school_class_id', 'section_id'])
            ->toBase()
            ->merge(
                $teacher->classTeacherAssignments()
                    ->where('status', 'active')
                    ->get(['academic_year_id', 'school_class_id', 'section_id'])
                    ->toBase(),
            );

        $isAuthorized = $student->enrollments()
            ->where('status', 'enrolled')
            ->get(['academic_year_id', 'school_class_id', 'section_id'])
            ->contains(fn ($enrollment) => $allowedPairs->contains(fn ($pair) => (int) $pair->academic_year_id === (int) $enrollment->academic_year_id
                && (int) $pair->school_class_id === (int) $enrollment->school_class_id
                && (int) $pair->section_id === (int) $enrollment->section_id));

        abort_unless($isAuthorized, 403, 'You are not assigned to this student\'s class.');

        $student->load([
            'currentEnrollment.academicYear:id,name',
            'currentEnrollment.schoolClass:id,name,code',
            'currentEnrollment.section:id,name',
        ]);

        return Inertia::render('Teacher/StudentProfile', [
            'student' => $student,
        ]);
    }
}

