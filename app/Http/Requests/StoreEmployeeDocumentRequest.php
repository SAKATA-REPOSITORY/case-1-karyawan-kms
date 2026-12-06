<?php

namespace App\Http\Requests;

use App\Models\EmployeeDocument;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeDocumentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category' => ['required', Rule::in(EmployeeDocument::CATEGORIES)],
            'title' => ['required', 'string', 'max:200'],
            'recorded_at' => ['required', 'date'],
            'change_note' => ['nullable', 'string', 'max:1000'],
            'file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'category.required' => 'Kategori dokumen wajib dipilih.',
            'title.required' => 'Judul dokumen wajib diisi.',
            'recorded_at.required' => 'Tanggal pencatatan dokumen wajib diisi.',
            'file.mimes' => 'Berkas harus berformat PDF, JPG, JPEG, atau PNG.',
            'file.max' => 'Ukuran berkas maksimal 5 MB.',
        ];
    }
}
