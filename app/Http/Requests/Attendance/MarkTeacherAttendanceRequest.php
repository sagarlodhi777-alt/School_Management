<?php

namespace App\Http\Requests\Attendance;

use App\Models\TeacherAttendance;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class MarkTeacherAttendanceRequest extends FormRequest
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
        return [
            'attendance_date' => ['required', 'date'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.teacher_id' => ['required', 'integer', 'exists:teachers,id'],
            'records.*.status' => ['required', Rule::in(TeacherAttendance::STATUSES)],
            'records.*.remarks' => ['nullable', 'string', 'max:255'],
        ];
    }
}

