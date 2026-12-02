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

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $periodId = $this->route('period')?->id;

        return [
            'name' => ['required', 'string', 'max:80', Rule::unique('periods', 'name')->ignore($periodId)],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'is_break' => ['boolean'],
            'sort_order' => ['required', 'integer', 'min:1', 'max:50'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

