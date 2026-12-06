<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmployeeEvaluationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'employee_id' => $this->employee_id,
            'period' => $this->period,
            'target_achievement' => $this->target_achievement,
            'workload_score' => $this->workload_score,
            'performance_score' => $this->performance_score,
            'competency_score' => $this->competency_score,
            'competency_summary' => $this->competency_summary,
            'progress_status' => $this->progress_status,
            'created_at_formatted' => $this->created_at?->translatedFormat('d M Y'),
        ];
    }
}
