<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class TeacherRequest extends FormRequest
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
        $isUpdate = $teacherId !== null;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:150', Rule::unique('teachers', 'email')->ignore($teacherId)],
            'password' => [$isUpdate ? 'nullable' : 'required', 'string', 'min:6'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'employee_id' => ['nullable', 'string', 'max:50', Rule::unique('teachers', 'employee_id')->ignore($teacherId)],
            'phone' => ['nullable', 'string', 'max:30'],
            'department' => ['nullable', 'string', 'max:100'],
            'qualification' => ['nullable', 'string', 'max:150'],
            'joining_date' => ['nullable', 'date'],
            'specialization' => ['nullable', 'string', 'max:150'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'address' => ['nullable', 'string', 'max:500'],
        ];
    }
}

