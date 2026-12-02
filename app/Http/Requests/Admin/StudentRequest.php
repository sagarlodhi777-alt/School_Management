<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class StudentRequest extends FormRequest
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
        $studentId = $this->route('student')?->id;
        $isUpdate = $studentId !== null;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:150', Rule::unique('students', 'email')->ignore($studentId)],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:6'],
            'status' => ['required', Rule::in(['active', 'inactive', 'transferred'])],
            'admission_no' => ['nullable', 'string', 'max:50', Rule::unique('students', 'admission_no')->ignore($studentId)],
            'registration_number' => ['nullable', 'string', 'max:60', Rule::unique('students', 'registration_number')->ignore($studentId)],
            'phone' => ['nullable', 'string', 'max:30'],
            'date_of_birth' => ['nullable', 'date'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'admission_date' => ['nullable', 'date'],
            'blood_group' => ['nullable', 'string', 'max:15'],
            'address' => ['nullable', 'string', 'max:500'],
            'guardian_name' => ['nullable', 'string', 'max:120'],
            'guardian_phone' => ['nullable', 'string', 'max:30'],
            'guardian_relation' => ['nullable', 'string', 'max:50'],
            'academic_year_id' => ['nullable', 'exists:academic_years,id'],
            'school_class_id' => ['nullable', 'required_with:academic_year_id', 'exists:school_classes,id'],
            'section_id' => [
                'nullable',
                'required_with:school_class_id',
                Rule::exists('sections', 'id')->where(fn ($query) => $query->where('school_class_id', $this->input('school_class_id'))),
            ],
            'roll_number' => ['nullable', 'string', 'max:30'],
        ];
    }
}

