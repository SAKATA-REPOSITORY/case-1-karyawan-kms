<?php

namespace App\Http\Requests;

use App\Models\EmployeeEvaluation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeEvaluationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'period' => ['required', 'string', 'max:20'],
            'target_achievement' => ['required', 'integer', 'min:0', 'max:100'],
            'workload_score' => ['required', 'integer', 'min:0', 'max:100'],
            'performance_score' => ['required', 'integer', 'min:0', 'max:100'],
            'competency_score' => ['required', 'integer', 'min:0', 'max:100'],
            'competency_summary' => ['required', 'string', 'max:1500'],
            'progress_status' => ['required', Rule::in(EmployeeEvaluation::PROGRESS_STATUSES)],
        ];
    }

    public function messages(): array
    {
        return [
            'period.required' => 'Periode evaluasi wajib diisi (misal 2026-S1).',
            'target_achievement.required' => 'Skor pencapaian target wajib diisi.',
            'workload_score.required' => 'Skor beban kerja wajib diisi.',
            'performance_score.required' => 'Skor kinerja wajib diisi.',
            'competency_score.required' => 'Skor kompetensi wajib diisi.',
            'competency_summary.required' => 'Ringkasan evaluasi dan kompetensi wajib diisi.',
        ];
    }
}
