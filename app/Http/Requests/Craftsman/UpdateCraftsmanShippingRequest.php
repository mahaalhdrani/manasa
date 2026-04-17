<?php

namespace App\Http\Requests\Craftsman;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCraftsmanShippingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'shipping_enabled' => ['required', 'boolean'],
            'pickup_enabled' => ['required', 'boolean'],
            'local_shipping_fee' => ['required', 'numeric', 'min:0'],
            'national_shipping_fee' => ['required', 'numeric', 'min:0'],
            'free_shipping_threshold' => ['nullable', 'numeric', 'min:0'],
            'estimated_shipping_days' => ['required', 'integer', 'min:1', 'max:60'],
            'shipping_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
