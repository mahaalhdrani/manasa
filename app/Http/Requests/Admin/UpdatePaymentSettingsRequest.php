<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePaymentSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'payment_gateway_label' => ['required', 'string', 'max:255'],
            'payment_gateway_enabled' => ['required', 'boolean'],
            'cash_on_delivery_enabled' => ['required', 'boolean'],
            'bank_transfer_enabled' => ['required', 'boolean'],
            'bank_transfer_account_name' => ['nullable', 'string', 'max:255'],
            'bank_transfer_iban' => ['nullable', 'string', 'max:255'],
            'bank_transfer_instructions' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
