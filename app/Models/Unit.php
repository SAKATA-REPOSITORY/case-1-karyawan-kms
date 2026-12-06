<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Unit extends Model
{
    use HasFactory;

    protected $fillable = [
        'code',
        'name',
        'ideal_capacity',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'ideal_capacity' => 'integer',
        ];
    }

    public function employees(): HasMany
    {
        return $this->hasMany(Employee::class);
    }

    public function activeEmployees(): HasMany
    {
        return $this->hasMany(Employee::class)->where('status', 'Aktif');
    }

    // Threshold below 80% of ideal capacity indicates understaffing risk.
    public function resolveCapacityStatus(?int $activeCount = null): string
    {
        $count = $activeCount ?? $this->active_employees_count ?? $this->activeEmployees()->count();

        if ($count > $this->ideal_capacity) {
            return 'Overload';
        }

        if ($count < (int) ceil($this->ideal_capacity * 0.8)) {
            return 'Kekurangan';
        }

        return 'Normal';
    }
}
