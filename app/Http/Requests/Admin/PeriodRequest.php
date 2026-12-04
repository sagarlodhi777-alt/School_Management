<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class PeriodRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::guard('admin')->check();
    }

    protected function prepareForValidation(): void
    {
        if ($this->input('school_class_id') === '' || $this->input('school_class_id') === 'global') {
            $this->merge(['school_class_id' => null]);
        }
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $periodId = $this->route('period')?->id;
        $classId = $this->input('school_class_id');

        return [
            'school_class_id' => ['nullable', 'integer', 'exists:school_classes,id'],
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::unique('periods', 'name')
                    ->where(fn ($query) => $classId
                        ? $query->where('school_class_id', $classId)
                        : $query->whereNull('school_class_id'))
                    ->ignore($periodId),
            ],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'is_break' => ['boolean'],
            'sort_order' => ['required', 'integer', 'min:1', 'max:50'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}
