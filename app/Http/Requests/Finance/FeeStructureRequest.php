<?php

namespace App\Http\Requests\Finance;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class FeeStructureRequest extends FormRequest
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
        $structureId = $this->route('feeStructure')?->id;

        return [
            'academic_year_id' => ['required', 'exists:academic_years,id'],
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'fee_category_id' => ['required', 'exists:fee_categories,id'],
            'name' => [
                'required',
                'string',
                'max:150',
                Rule::unique('fee_structures', 'name')
                    ->where(fn ($query) => $query
                        ->where('academic_year_id', $this->input('academic_year_id'))
                        ->where('school_class_id', $this->input('school_class_id'))
                        ->where('fee_category_id', $this->input('fee_category_id')))
                    ->ignore($structureId),
            ],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'frequency' => ['required', Rule::in(['one_time', 'monthly', 'quarterly', 'annual'])],
            'due_date' => ['nullable', 'date'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

