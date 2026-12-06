<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmployeeEvaluationRequest;
use App\Models\Employee;
use App\Models\EmployeeEvaluation;
use Illuminate\Http\RedirectResponse;

class EmployeeEvaluationController extends Controller
{
    public function store(StoreEmployeeEvaluationRequest $request, Employee $employee): RedirectResponse
    {
        $employee->evaluations()->create($request->validated());

        return redirect()
            ->route('employees.show', ['employee' => $employee->id, 'tab' => 'evaluations'])
            ->with('success', 'Evaluasi progres dan kinerja pegawai berhasil disimpan.');
    }

    public function destroy(Employee $employee, EmployeeEvaluation $evaluation): RedirectResponse
    {
        abort_unless($evaluation->employee_id === $employee->id, 404);

        $evaluation->delete();

        return redirect()
            ->route('employees.show', ['employee' => $employee->id, 'tab' => 'evaluations'])
            ->with('success', 'Riwayat evaluasi berhasil dihapus.');
    }
}
