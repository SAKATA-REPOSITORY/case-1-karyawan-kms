<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmployeeDocumentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'employee_id' => $this->employee_id,
            'category' => $this->category,
            'title' => $this->title,
            'file_path' => $this->file_path,
            'has_file' => (bool) $this->file_path,
            'change_note' => $this->change_note,
            'recorded_at' => $this->recorded_at?->toDateString(),
            'recorded_at_formatted' => $this->recorded_at?->translatedFormat('d M Y'),
        ];
    }
}
