<?php

namespace App\Http\Requests;

use App\Models\Employee;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $employeeId = $this->route('employee')?->id;

        return [
            'unit_id' => ['required', 'integer', 'exists:units,id'],
            'nip' => ['required', 'string', 'max:30', Rule::unique('employees', 'nip')->ignore($employeeId)],
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150', Rule::unique('employees', 'email')->ignore($employeeId)],
            'birth_date' => ['required', 'date', 'before:today'],
            'family_card_number' => ['required', 'string', 'max:30'],
            'children_count' => ['required', 'integer', 'min:0', 'max:20'],
            'education_grade' => ['required', Rule::in(Employee::EDUCATION_GRADES)],
            'functional_position' => ['required', Rule::in(Employee::FUNCTIONAL_POSITIONS)],
            'tupoksi' => ['required', 'string', 'max:2000'],
            'retirement_age' => ['required', 'integer', 'min:50', 'max:75'],
            'status' => ['required', Rule::in(Employee::STATUSES)],
        ];
    }

    public function messages(): array
    {
        return (new StoreEmployeeRequest())->messages();
    }
}
