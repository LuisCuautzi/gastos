<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // Los ingresos no llevan presupuesto
        if ($this->input('type') === 'ingreso') {
            $this->merge(['monthly_budget' => null]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required', 'string', 'max:50',
                Rule::unique('categories')
                    ->where(fn ($q) => $q
                        ->where('user_id', $this->user()->id)
                        ->where('type', $this->input('type')))
                    ->ignore($this->route('category')),
            ],
            'type' => ['required', Rule::in(['ingreso', 'gasto'])],
            'color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'monthly_budget' => ['nullable', 'numeric', 'min:0', 'max:9999999999.99'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'nombre',
            'type' => 'tipo',
            'monthly_budget' => 'presupuesto mensual',
        ];
    }
}