<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUnitRequest;
use App\Http\Requests\UpdateUnitRequest;
use App\Http\Resources\UnitResource;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\QueryBuilder;

class UnitController extends Controller
{
    public function index(Request $request): Response
    {
        $allUnits = Unit::withCount(['employees', 'activeEmployees'])->get();
        $allResolved = UnitResource::collection($allUnits)->resolve();

        $units = QueryBuilder::for(Unit::query()->withCount(['employees', 'activeEmployees']))
            ->allowedFilters(
                AllowedFilter::callback('search', function (Builder $query, $value): void {
                    $term = trim((string) $value);
                    $query->where(function (Builder $sub) use ($term): void {
                        $sub->where('code', 'like', "%{$term}%")
                            ->orWhere('name', 'like', "%{$term}%");
                    });
                }),
            )
            ->allowedSorts('code', 'name', 'ideal_capacity')
            ->defaultSort('code')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Units/Index', [
            'units' => $units->through(
                fn (Unit $unit) => (new UnitResource($unit))->resolve(),
            ),
            'filters' => [
                'filter' => (object) $request->input('filter', []),
                'sort' => (string) $request->input('sort', 'code'),
            ],
            'summary' => [
                'total' => count($allResolved),
                'overload' => collect($allResolved)->where('capacity_status', 'Overload')->count(),
                'normal' => collect($allResolved)->where('capacity_status', 'Normal')->count(),
                'understaffed' => collect($allResolved)->where('capacity_status', 'Kekurangan')->count(),
            ],
        ]);
    }

    public function store(StoreUnitRequest $request): RedirectResponse
    {
        $unit = Unit::create($request->validated());

        return redirect()
            ->route('units.index')
            ->with('success', "Unit {$unit->code} ({$unit->name}) berhasil ditambahkan.");
    }

    public function update(UpdateUnitRequest $request, Unit $unit): RedirectResponse
    {
        $unit->update($request->validated());

        return redirect()
            ->route('units.index')
            ->with('success', "Kapasitas dan data unit {$unit->code} berhasil diperbarui.");
    }

    public function destroy(Unit $unit): RedirectResponse
    {
        if ($unit->employees()->exists()) {
            return redirect()
                ->route('units.index')
                ->with('error', "Unit {$unit->code} tidak dapat dihapus karena masih memiliki pegawai terdaftar.");
        }

        $code = $unit->code;
        $unit->delete();

        return redirect()
            ->route('units.index')
            ->with('success', "Unit {$code} berhasil dihapus.");
    }
}
