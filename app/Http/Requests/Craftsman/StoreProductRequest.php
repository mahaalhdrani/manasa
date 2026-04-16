<?php

namespace App\Http\Requests\Craftsman;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:5000'],
            'craft_id' => ['required', 'integer', 'exists:crafts,id'],
            'price' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0', 'max:999999'],
            'preparation_days' => ['required', 'integer', 'min:0', 'max:365'],
            'attributes' => ['nullable', 'array', 'max:12'],
            'attributes.*.name' => ['nullable', 'string', 'max:100'],
            'attributes.*.value' => ['nullable', 'string', 'max:255'],
            'images' => ['nullable', 'array', 'max:8'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'existing_image_ids' => ['nullable', 'array'],
            'existing_image_ids.*' => ['integer'],
            'primary_existing_image_id' => ['nullable', 'integer'],
            'primary_new_image_index' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
        ];
    }

    /**
     * @return array<int, \Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $existingImageCount = collect($this->input('existing_image_ids', []))
                    ->map(static fn (mixed $imageId): int => (int) $imageId)
                    ->filter()
                    ->unique()
                    ->count();

                $uploadedImageCount = count($this->file('images', []));

                if (($existingImageCount + $uploadedImageCount) > 8) {
                    $validator->errors()->add(
                        'images',
                        'يمكن إضافة 8 صور كحد أقصى لكل منتج.',
                    );
                }
            },
        ];
    }
}
