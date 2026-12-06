<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEmployeeDocumentRequest;
use App\Models\Employee;
use App\Models\EmployeeDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class EmployeeDocumentController extends Controller
{
    public function store(StoreEmployeeDocumentRequest $request, Employee $employee): RedirectResponse
    {
        $data = $request->safe()->except('file');

        if ($request->hasFile('file')) {
            $data['file_path'] = $request->file('file')->store("employee-documents/{$employee->id}", 'public');
        }

        $employee->documents()->create($data);

        return redirect()
            ->route('employees.show', ['employee' => $employee->id, 'tab' => 'documents'])
            ->with('success', 'Dokumen kepegawaian berhasil dicatat ke repositori.');
    }

    public function download(Employee $employee, EmployeeDocument $document): BinaryFileResponse
    {
        abort_unless($document->employee_id === $employee->id && $document->file_path, 404);
        abort_unless(Storage::disk('public')->exists($document->file_path), 404);

        return response()->download(Storage::disk('public')->path($document->file_path));
    }

    public function destroy(Employee $employee, EmployeeDocument $document): RedirectResponse
    {
        abort_unless($document->employee_id === $employee->id, 404);

        if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
            Storage::disk('public')->delete($document->file_path);
        }

        $document->delete();

        return redirect()
            ->route('employees.show', ['employee' => $employee->id, 'tab' => 'documents'])
            ->with('success', 'Catatan dokumen berhasil dihapus dari repositori.');
    }
}
