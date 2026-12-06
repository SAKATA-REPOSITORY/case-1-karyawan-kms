<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\EmployeeDocumentController;
use App\Http\Controllers\EmployeeEvaluationController;
use App\Http\Controllers\UnitController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard');

Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

Route::resource('employees', EmployeeController::class);

Route::post('/employees/{employee}/documents', [EmployeeDocumentController::class, 'store'])
    ->name('employees.documents.store');
Route::get('/employees/{employee}/documents/{document}/download', [EmployeeDocumentController::class, 'download'])
    ->name('employees.documents.download');
Route::delete('/employees/{employee}/documents/{document}', [EmployeeDocumentController::class, 'destroy'])
    ->name('employees.documents.destroy');

Route::post('/employees/{employee}/evaluations', [EmployeeEvaluationController::class, 'store'])
    ->name('employees.evaluations.store');
Route::delete('/employees/{employee}/evaluations/{evaluation}', [EmployeeEvaluationController::class, 'destroy'])
    ->name('employees.evaluations.destroy');

Route::resource('units', UnitController::class)->only(['index', 'store', 'update', 'destroy']);
