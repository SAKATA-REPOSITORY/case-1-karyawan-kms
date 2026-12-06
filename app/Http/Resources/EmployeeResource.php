<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmployeeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'unit_id' => $this->unit_id,
            'nip' => $this->nip,
            'name' => $this->name,
            'email' => $this->email,
            'birth_date' => $this->birth_date?->toDateString(),
            'birth_date_formatted' => $this->birth_date?->translatedFormat('d M Y'),
            'family_card_number' => $this->family_card_number,
            'children_count' => $this->children_count,
            'education_grade' => $this->education_grade,
            'functional_position' => $this->functional_position,
            'tupoksi' => $this->tupoksi,
            'retirement_age' => $this->retirement_age,
            'status' => $this->status,
            'retirement_date' => $this->retirement_date,
            'retirement_date_formatted' => $this->birth_date
                ? $this->birth_date->copy()->addYears($this->retirement_age)->translatedFormat('d M Y')
                : null,
            'years_to_retirement' => $this->years_to_retirement,
            'is_near_retirement' => $this->is_near_retirement,
            'unit' => $this->whenLoaded('unit', fn () => [
                'id' => $this->unit->id,
                'code' => $this->unit->code,
                'name' => $this->unit->name,
            ]),
            'latest_evaluation' => $this->whenLoaded(
                'latestEvaluation',
                fn () => $this->latestEvaluation
                    ? (new EmployeeEvaluationResource($this->latestEvaluation))->resolve()
                    : null,
            ),
            'documents' => $this->whenLoaded(
                'documents',
                fn () => EmployeeDocumentResource::collection($this->documents)->resolve(),
            ),
            'evaluations' => $this->whenLoaded(
                'evaluations',
                fn () => EmployeeEvaluationResource::collection($this->evaluations)->resolve(),
            ),
        ];
    }
}
