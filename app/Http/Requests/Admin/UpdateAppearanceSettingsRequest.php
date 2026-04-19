<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAppearanceSettingsRequest extends FormRequest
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
            'theme' => ['required', Rule::in(['light', 'dark', 'system'])],
            'language' => ['required', Rule::in(['ar', 'en'])],
            'direction' => ['required', Rule::in(['rtl', 'ltr'])],
            'languages_enabled' => ['required', 'array', 'min:1'],
            'languages_enabled.*' => [Rule::in(['ar', 'en'])],
            'language_switch_enabled' => ['required', 'boolean'],
        ];
    }
}
