<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmployeeRequest;
use App\Http\Requests\UpdateEmployeeRequest;
use App\Http\Resources\EmployeeResource;
use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\EmployeeEvaluation;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\QueryBuilder\AllowedFilter;
use Spatie\QueryBuilder\AllowedSort;
use Spatie\QueryBuilder\QueryBuilder;

class EmployeeController extends Controller
{
    public function index(Request $request): Response
    {
        $employees = QueryBuilder::for(Employee::query()->with(['unit', 'latestEvaluation']))
            ->allowedFilters(
                AllowedFilter::callback('search', function (Builder $query, $value): void {
                    $term = trim((string) $value);
                    $query->where(function (Builder $sub) use ($term): void {
                        $sub->where('name', 'like', "%{$term}%")
                            ->orWhere('nip', 'like', "%{$term}%")
                            ->orWhere('email', 'like', "%{$term}%");
                    });
                }),
                AllowedFilter::exact('unit_id'),
                AllowedFilter::exact('education_grade'),
                AllowedFilter::exact('functional_position'),
                AllowedFilter::exact('status'),
                AllowedFilter::callback('retirement', function (Builder $query, $value): void {
                    if ($value !== 'near') {
                        return;
                    }

                    $today = now()->toDateString();
                    $limit = now()->addYears(5)->toDateString();

                    $query->where('status', 'Aktif');
                    if (DB::getDriverName() === 'sqlite') {
                        $query->whereRaw(
                            "date(birth_date, '+' || retirement_age || ' years') BETWEEN ? AND ?",
                            [$today, $limit],
                        );
                    } else {
                        $query->whereRaw(
                            'DATE_ADD(birth_date, INTERVAL retirement_age YEAR) BETWEEN ? AND ?',
                            [$today, $limit],
                        );
                    }
                }),
            )
            ->allowedSorts(
                'name',
                'nip',
                'education_grade',
                'birth_date',
                AllowedSort::field('status'),
            )
            ->defaultSort('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Employees/Index', [
            'employees' => $employees->through(
                fn (Employee $employee) => (new EmployeeResource($employee))->resolve(),
            ),
            'filters' => [
                'filter' => (object) $request->input('filter', []),
                'sort' => (string) $request->input('sort', 'name'),
            ],
            'units' => Unit::orderBy('code')->get(['id', 'code', 'name']),
            'options' => [
                'educationGrades' => Employee::EDUCATION_GRADES,
                'functionalPositions' => Employee::FUNCTIONAL_POSITIONS,
                'statuses' => Employee::STATUSES,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Employees/Form', [
            'employee' => null,
            'units' => Unit::orderBy('code')->get(['id', 'code', 'name']),
            'options' => [
                'educationGrades' => Employee::EDUCATION_GRADES,
                'functionalPositions' => Employee::FUNCTIONAL_POSITIONS,
                'statuses' => Employee::STATUSES,
            ],
        ]);
    }

    public function store(StoreEmployeeRequest $request): RedirectResponse
    {
        $employee = Employee::create($request->validated());

        return redirect()
            ->route('employees.show', $employee)
            ->with('success', "Data pegawai {$employee->name} berhasil ditambahkan.");
    }

    public function show(Employee $employee): Response
    {
        $employee->load(['unit', 'documents', 'evaluations', 'latestEvaluation']);

        return Inertia::render('Employees/Show', [
            'employee' => (new EmployeeResource($employee))->resolve(),
            'options' => [
                'documentCategories' => EmployeeDocument::CATEGORIES,
                'progressStatuses' => EmployeeEvaluation::PROGRESS_STATUSES,
            ],
        ]);
    }

    public function edit(Employee $employee): Response
    {
        return Inertia::render('Employees/Form', [
            'employee' => (new EmployeeResource($employee))->resolve(),
            'units' => Unit::orderBy('code')->get(['id', 'code', 'name']),
            'options' => [
                'educationGrades' => Employee::EDUCATION_GRADES,
                'functionalPositions' => Employee::FUNCTIONAL_POSITIONS,
                'statuses' => Employee::STATUSES,
            ],
        ]);
    }

    public function update(UpdateEmployeeRequest $request, Employee $employee): RedirectResponse
    {
        $employee->update($request->validated());

        return redirect()
            ->route('employees.show', $employee)
            ->with('success', "Profil pegawai {$employee->name} berhasil diperbarui.");
    }

    public function destroy(Employee $employee): RedirectResponse
    {
        $name = $employee->name;
        $employee->delete();

        return redirect()
            ->route('employees.index')
            ->with('success', "Data pegawai {$name} telah dihapus.");
    }
}
