<?php

namespace App\Http\Requests;

use App\Models\Employee;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'unit_id' => ['required', 'integer', 'exists:units,id'],
            'nip' => ['required', 'string', 'max:30', 'unique:employees,nip'],
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', 'unique:employees,email'],
            'birth_date' => ['required', 'date', 'before:today'],
            'family_card_number' => ['required', 'string', 'max:30'],
            'children_count' => ['required', 'integer', 'min:0', 'max:20'],
            'education_grade' => ['required', Rule::in(Employee::EDUCATION_GRADES)],
            'functional_position' => ['required', Rule::in(Employee::FUNCTIONAL_POSITIONS)],
            'tupoksi' => ['required', 'string', 'max:2000'],
            'retirement_age' => ['nullable', 'integer', 'min:50', 'max:75'],
            'status' => ['required', Rule::in(Employee::STATUSES)],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (! $this->filled('retirement_age') && $this->filled('functional_position')) {
            $this->merge([
                'retirement_age' => Employee::defaultRetirementAge((string) $this->input('functional_position')),
            ]);
        }
    }

    public function messages(): array
    {
        return [
            'unit_id.required' => 'Unit penempatan wajib dipilih.',
            'nip.required' => 'NIP pegawai wajib diisi.',
            'nip.unique' => 'NIP tersebut sudah terdaftar.',
            'name.required' => 'Nama lengkap pegawai wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'email.unique' => 'Email tersebut sudah digunakan pegawai lain.',
            'birth_date.required' => 'Tanggal lahir wajib diisi.',
            'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
            'family_card_number.required' => 'Nomor Kartu Keluarga wajib diisi.',
            'children_count.required' => 'Jumlah anak wajib diisi (isi 0 jika belum memiliki anak).',
            'tupoksi.required' => 'Tugas pokok dan fungsi wajib diisi.',
        ];
    }
}
