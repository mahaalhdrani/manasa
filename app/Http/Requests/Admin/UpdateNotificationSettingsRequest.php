<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateNotificationSettingsRequest extends FormRequest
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
            'admin_email_notifications_enabled' => ['required', 'boolean'],
            'admin_sms_notifications_enabled' => ['required', 'boolean'],
            'admin_order_alert_email' => ['nullable', 'email', 'max:255'],
            'admin_support_email' => ['nullable', 'email', 'max:255'],
            'admin_daily_report_enabled' => ['required', 'boolean'],
        ];
    }
}
