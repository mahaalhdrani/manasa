<?php

namespace App\Http\Requests\Craftsman;

use App\Enums\SubscriptionPackage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RenewSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'package' => ['required', 'string', Rule::in(SubscriptionPackage::values())],
        ];
    }
}
