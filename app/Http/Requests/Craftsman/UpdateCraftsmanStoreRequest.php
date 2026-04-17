<?php

namespace App\Http\Requests\Craftsman;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCraftsmanStoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2500'],
            'support_phone' => ['nullable', 'string', 'max:30'],
            'support_email' => ['nullable', 'email', 'max:255'],
            'custom_order_policy' => ['nullable', 'string', 'max:5000'],
            'pickup_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
