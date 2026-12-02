<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class TeacherAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::guard('admin')->check();
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $teacherId = $this->route('teacher')?->id;

        return [
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'section_id' => [
                'required',
                Rule::exists('sections', 'id')->where(fn ($query) => $query->where('school_class_id', $this->input('school_class_id'))),
            ],
            'subject_id' => [
                'required',
                'exists:subjects,id',
                Rule::unique('teacher_subject_assignments', 'subject_id')
                    ->where(fn ($query) => $query
                        ->where('academic_year_id', $this->input('academic_year_id'))
                        ->where('teacher_id', $teacherId)
                        ->where('school_class_id', $this->input('school_class_id'))
                        ->where('section_id', $this->input('section_id'))),
            ],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

