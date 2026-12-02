<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class ClassSubjectRequest extends FormRequest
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
        $mappingId = $this->route('classSubject')?->id;

        return [
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'subject_id' => [
                'required',
                'exists:subjects,id',
                Rule::unique('class_subjects', 'subject_id')
                    ->where(fn ($query) => $query
                        ->where('academic_year_id', $this->input('academic_year_id'))
                        ->where('school_class_id', $this->input('school_class_id')))
                    ->ignore($mappingId),
            ],
            'is_compulsory' => ['boolean'],
            'weekly_periods' => ['required', 'integer', 'min:1', 'max:40'],
            'full_marks' => ['required', 'integer', 'min:1', 'max:1000'],
            'pass_marks' => ['required', 'integer', 'min:0', 'lte:full_marks'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

