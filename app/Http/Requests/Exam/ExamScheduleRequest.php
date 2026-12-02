<?php

namespace App\Http\Requests\Exam;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class ExamScheduleRequest extends FormRequest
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
        $examId = $this->route('examination')?->id;

        return [
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'section_id' => [
                'required',
                Rule::exists('sections', 'id')->where(fn ($query) => $query->where('school_class_id', $this->input('school_class_id'))),
            ],
            'subject_id' => [
                'required',
                'exists:subjects,id',
                Rule::unique('exam_schedules', 'subject_id')
                    ->where(fn ($query) => $query
                        ->where('examination_id', $examId)
                        ->where('school_class_id', $this->input('school_class_id'))
                        ->where('section_id', $this->input('section_id'))),
            ],
            'teacher_id' => ['nullable', 'exists:teachers,id'],
            'exam_date' => ['required', 'date'],
            'start_time' => ['nullable', 'date_format:H:i'],
            'end_time' => ['nullable', 'date_format:H:i', 'after:start_time'],
            'room_number' => ['nullable', 'string', 'max:50'],
            'full_marks' => ['required', 'numeric', 'min:1', 'max:1000'],
            'pass_marks' => ['required', 'numeric', 'min:0', 'lte:full_marks'],
        ];
    }
}

