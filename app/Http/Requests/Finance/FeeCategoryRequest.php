<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class FeeCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Auth::guard('admin')->check() || Auth::guard('accountant')->check();
    }

    /**
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $categoryId = $this->route('feeCategory')?->id;

        return [
            'name' => ['required', 'string', 'max:120', Rule::unique('fee_categories', 'name')->ignore($categoryId)],
            'code' => ['required', 'string', 'max:30', Rule::unique('fee_categories', 'code')->ignore($categoryId)],
            'description' => ['nullable', 'string', 'max:500'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

