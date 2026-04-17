<?php

namespace App\Http\Requests\Craftsman;

use Illuminate\Foundation\Http\FormRequest;

class UpdateReviewReplyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'reply' => ['required', 'string', 'min:2', 'max:5000'],
        ];
    }
}
