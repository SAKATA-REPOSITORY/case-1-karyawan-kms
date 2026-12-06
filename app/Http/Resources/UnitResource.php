<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UnitResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $activeCount = (int) ($this->active_employees_count ?? $this->activeEmployees()->count());
        $totalCount = (int) ($this->employees_count ?? $this->employees()->count());
        $ideal = max(1, (int) $this->ideal_capacity);

        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'ideal_capacity' => (int) $this->ideal_capacity,
            'description' => $this->description,
            'active_employees_count' => $activeCount,
            'total_employees_count' => $totalCount,
            'capacity_ratio' => (int) round(($activeCount / $ideal) * 100),
            'capacity_status' => $this->resolveCapacityStatus($activeCount),
        ];
    }
}
