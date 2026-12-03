<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class FeeDiscountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::guard('accountant')->check() || Auth::guard('admin')->check();
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'student_fee_id' => ['required', 'exists:student_fees,id'],
            'title' => ['required', 'string', 'max:150'],
            'discount_type' => ['required', Rule::in(['fixed', 'percentage'])],
            'value' => [
                'required',
                'numeric',
                'min:0.01',
                Rule::when($this->input('discount_type') === 'percentage', ['max:100']),
            ],
            'reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}

