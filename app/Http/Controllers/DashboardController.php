<?php

namespace App\Http\Controllers;

use App\Http\Resources\EmployeeResource;
use App\Http\Resources\UnitResource;
use App\Models\Employee;
use App\Models\Unit;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $employees = Employee::with(['unit', 'latestEvaluation'])->get();
        $activeEmployees = $employees->where('status', 'Aktif')->values();
        $units = Unit::withCount(['employees', 'activeEmployees'])->orderBy('code')->get();

        $evaluatedActive = $activeEmployees->filter(fn (Employee $employee) => $employee->latestEvaluation !== null);
        $avgPerformance = $evaluatedActive->isNotEmpty()
            ? (int) round($evaluatedActive->avg(fn (Employee $e) => $e->latestEvaluation->performance_score))
            : 0;
        $avgTargetAchievement = $evaluatedActive->isNotEmpty()
            ? (int) round($evaluatedActive->avg(fn (Employee $e) => $e->latestEvaluation->target_achievement))
            : 0;

        $nearRetirementEmployees = $activeEmployees
            ->filter(fn (Employee $employee) => $employee->is_near_retirement)
            ->sortBy('years_to_retirement')
            ->values();

        $unitSummaries = UnitResource::collection($units)->resolve();
        $overloadUnitsCount = collect($unitSummaries)->where('capacity_status', 'Overload')->count();
        $understaffedUnitsCount = collect($unitSummaries)->where('capacity_status', 'Kekurangan')->count();

        $educationDistribution = collect(Employee::EDUCATION_GRADES)->map(function (string $grade) use ($activeEmployees) {
            $count = $activeEmployees->where('education_grade', $grade)->count();
            $total = max(1, $activeEmployees->count());

            return [
                'grade' => $grade,
                'count' => $count,
                'percentage' => (int) round(($count / $total) * 100),
            ];
        })->values();

        $positionDistribution = collect(Employee::FUNCTIONAL_POSITIONS)->map(function (string $position) use ($activeEmployees) {
            return [
                'position' => $position,
                'count' => $activeEmployees->where('functional_position', $position)->count(),
            ];
        })->values();

        $unitCapacityComparison = collect($unitSummaries)->map(fn (array $unit) => [
            'code' => $unit['code'],
            'name' => $unit['name'],
            'existing' => $unit['active_employees_count'],
            'ideal' => $unit['ideal_capacity'],
            'status' => $unit['capacity_status'],
        ])->values();

        $retirementProjection = $this->buildRetirementProjection($activeEmployees);

        $statusPriority = [
            'Perlu Perhatian' => 1,
            'On Track' => 2,
            'Selesai' => 3,
        ];

        $monitoringRows = $activeEmployees
            ->sortBy(function (Employee $employee) use ($statusPriority) {
                $status = $employee->latestEvaluation?->progress_status ?? 'On Track';

                return sprintf('%d-%s', $statusPriority[$status] ?? 9, $employee->name);
            })
            ->values()
            ->map(fn (Employee $employee) => (new EmployeeResource($employee))->resolve());

        $latestPeriod = $evaluatedActive
            ->map(fn (Employee $e) => $e->latestEvaluation->period)
            ->sortDesc()
            ->first() ?? '2026-S1';

        return Inertia::render('Dashboard/Index', [
            'kpis' => [
                'activeEmployeesCount' => $activeEmployees->count(),
                'totalEmployeesCount' => $employees->count(),
                'onLeaveCount' => $employees->where('status', 'Cuti')->count(),
                'retiredCount' => $employees->where('status', 'Pensiun')->count(),
                'avgPerformance' => $avgPerformance,
                'avgTargetAchievement' => $avgTargetAchievement,
                'nearRetirementCount' => $nearRetirementEmployees->count(),
                'overloadUnitsCount' => $overloadUnitsCount,
                'understaffedUnitsCount' => $understaffedUnitsCount,
                'latestPeriod' => $latestPeriod,
            ],
            'charts' => [
                'educationDistribution' => $educationDistribution,
                'positionDistribution' => $positionDistribution,
                'unitCapacityComparison' => $unitCapacityComparison,
                'retirementProjection' => $retirementProjection,
            ],
            'monitoringRows' => $monitoringRows,
            'nearRetirementEmployees' => $nearRetirementEmployees->map(
                fn (Employee $employee) => (new EmployeeResource($employee))->resolve(),
            ),
        ]);
    }

    private function buildRetirementProjection(Collection $activeEmployees): Collection
    {
        $currentYear = now()->year;
        $years = range($currentYear + 1, $currentYear + 5);

        $retiringThisYear = $activeEmployees->filter(function (Employee $employee) use ($currentYear) {
            if (! $employee->retirement_date) {
                return false;
            }
            $date = Carbon::parse($employee->retirement_date);

            return $date->year === $currentYear && $date->gte(now()->startOfDay());
        })->count();

        if ($retiringThisYear > 0) {
            array_unshift($years, $currentYear);
        }

        return collect($years)->map(function (int $year) use ($activeEmployees) {
            $retiring = $activeEmployees->filter(function (Employee $employee) use ($year) {
                if (! $employee->retirement_date) {
                    return false;
                }

                return Carbon::parse($employee->retirement_date)->year === $year;
            });

            return [
                'year' => (string) $year,
                'count' => $retiring->count(),
                'names' => $retiring->pluck('name')->values()->all(),
            ];
        })->values();
    }
}
