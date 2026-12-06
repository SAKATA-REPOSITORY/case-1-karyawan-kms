<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeEvaluation extends Model
{
    use HasFactory;

    public const PROGRESS_STATUSES = [
        'On Track',
        'Perlu Perhatian',
        'Selesai',
    ];

    protected $fillable = [
        'employee_id',
        'period',
        'target_achievement',
        'workload_score',
        'performance_score',
        'competency_score',
        'competency_summary',
        'progress_status',
    ];

    protected function casts(): array
    {
        return [
            'target_achievement' => 'integer',
            'workload_score' => 'integer',
            'performance_score' => 'integer',
            'competency_score' => 'integer',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
