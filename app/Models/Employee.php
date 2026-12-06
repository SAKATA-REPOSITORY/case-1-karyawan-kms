<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Employee extends Model
{
    use HasFactory;

    public const EDUCATION_GRADES = ['D3', 'S1', 'S2', 'S3'];

    public const FUNCTIONAL_POSITIONS = [
        'Staf/Tendik',
        'Asisten Ahli',
        'Lektor',
        'Lektor Kepala',
        'Guru Besar',
    ];

    public const STATUSES = ['Aktif', 'Cuti', 'Pensiun'];

    protected $fillable = [
        'unit_id',
        'nip',
        'name',
        'email',
        'birth_date',
        'family_card_number',
        'children_count',
        'education_grade',
        'functional_position',
        'tupoksi',
        'retirement_age',
        'status',
    ];

    protected $appends = [
        'retirement_date',
        'years_to_retirement',
        'is_near_retirement',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'children_count' => 'integer',
            'retirement_age' => 'integer',
        ];
    }

    public static function defaultRetirementAge(string $position): int
    {
        return match ($position) {
            'Staf/Tendik' => 60,
            'Guru Besar' => 70,
            default => 65,
        };
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(EmployeeDocument::class)->latest('recorded_at')->latest('id');
    }

    public function evaluations(): HasMany
    {
        return $this->hasMany(EmployeeEvaluation::class)->latest('period')->latest('id');
    }

    public function latestEvaluation(): HasOne
    {
        return $this->hasOne(EmployeeEvaluation::class)->latestOfMany('id');
    }

    protected function retirementDate(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->birth_date?->copy()->addYears($this->retirement_age)->toDateString(),
        );
    }

    protected function yearsToRetirement(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (! $this->birth_date) {
                    return null;
                }

                $target = $this->birth_date->copy()->addYears($this->retirement_age);
                $daysRemaining = now()->startOfDay()->diffInDays($target, false);

                return round(max(0, $daysRemaining / 365.25), 1);
            },
        );
    }

    protected function isNearRetirement(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->status === 'Aktif'
                && $this->years_to_retirement !== null
                && $this->years_to_retirement <= 5.0,
        );
    }
}
