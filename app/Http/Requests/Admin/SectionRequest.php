<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class SectionRequest extends FormRequest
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
        $sectionId = $this->route('section')?->id;

        return [
            'school_class_id' => ['required', 'exists:school_classes,id'],
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('sections', 'name')
                    ->where(fn ($query) => $query->where('school_class_id', $this->input('school_class_id')))
                    ->ignore($sectionId),
            ],
            'capacity' => ['required', 'integer', 'min:1', 'max:500'],
            'room_number' => ['nullable', 'string', 'max:50'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }
}

