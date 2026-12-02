<?php

namespace App\Http\Requests\Admin;

use App\Models\Period;
use App\Models\Timetable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class TimetableRequest extends FormRequest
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
        $period = Period::find($this->input('period_id'));
        $isBreak = $period?->is_break ?? false;

        return [
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'section_id' => [
                'required',
                Rule::exists('sections', 'id')->where(fn ($query) => $query->where('school_class_id', $this->input('school_class_id'))),
            ],
            'period_id' => ['required', 'exists:periods,id'],
            'day_of_week' => ['required', Rule::in(Timetable::DAYS)],
            'subject_id' => [$isBreak ? 'nullable' : 'required', 'exists:subjects,id'],
            'teacher_id' => [$isBreak ? 'nullable' : 'required', 'exists:teachers,id'],
            'room_number' => ['nullable', 'string', 'max:50'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

