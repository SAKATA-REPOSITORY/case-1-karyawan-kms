<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\EmployeeDocument;
use App\Models\EmployeeEvaluation;
use App\Models\Unit;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SimpegKmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_displays_seeded_kpis_charts_and_monitoring_rows(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Index')
                ->where('kpis.activeEmployeesCount', 24)
                ->where('kpis.totalEmployeesCount', 25)
                ->where('kpis.nearRetirementCount', 5)
                ->where('kpis.overloadUnitsCount', 1)
                ->where('kpis.understaffedUnitsCount', 1)
                ->has('charts.educationDistribution', 4)
                ->has('charts.positionDistribution', 5)
                ->has('charts.unitCapacityComparison', 5)
                ->has('monitoringRows', 24)
            );
    }

    public function test_employees_index_supports_spatie_query_builder_search_and_filters(): void
    {
        $this->seed(DatabaseSeeder::class);

        $fti = Unit::where('code', 'FTI')->firstOrFail();

        $this->get(route('employees.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Employees/Index')
                ->where('filters.sort', 'name')
                ->where('employees.total', 25)
            );

        $this->get(route('employees.index', ['filter' => ['search' => 'Hendra Wijaya']]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Employees/Index')
                ->where('employees.total', 1)
            );

        $this->get(route('employees.index', ['filter' => ['unit_id' => $fti->id]]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Employees/Index')
                ->where('employees.total', 8)
            );

        $this->get(route('employees.index', ['filter' => ['retirement' => 'near']]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Employees/Index')
                ->where('employees.total', 5)
            );
    }

    public function test_employee_full_crud_documents_and_evaluations(): void
    {
        $this->seed(DatabaseSeeder::class);
        Storage::fake('public');

        $unit = Unit::firstOrFail();

        $createResponse = $this->post(route('employees.store'), [
            'unit_id' => $unit->id,
            'nip' => '199001012026011099',
            'name' => 'Dr. Ilham Maulana, M.Sc.',
            'email' => 'ilham.maulana@kampus.ac.id',
            'birth_date' => '1990-01-01',
            'family_card_number' => '3273010101900099',
            'children_count' => 1,
            'education_grade' => 'S3',
            'functional_position' => 'Lektor',
            'tupoksi' => 'Mengajar kecerdasan komputasional dan membimbing riset.',
            'status' => 'Aktif',
        ]);

        $employee = Employee::where('nip', '199001012026011099')->firstOrFail();
        $this->assertSame(65, $employee->retirement_age);
        $createResponse->assertRedirect(route('employees.show', $employee));

        $this->get(route('employees.show', $employee))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Employees/Show')
                ->where('employee.nip', '199001012026011099')
            );

        $this->put(route('employees.update', $employee), [
            'unit_id' => $unit->id,
            'nip' => '199001012026011099',
            'name' => 'Dr. Ilham Maulana, M.Sc.',
            'email' => 'ilham.maulana@kampus.ac.id',
            'birth_date' => '1990-01-01',
            'family_card_number' => '3273010101900099',
            'children_count' => 2,
            'education_grade' => 'S3',
            'functional_position' => 'Lektor Kepala',
            'tupoksi' => 'Mengajar kecerdasan komputasional dan memimpin riset.',
            'retirement_age' => 65,
            'status' => 'Aktif',
        ])->assertRedirect(route('employees.show', $employee));

        $this->assertSame(2, $employee->fresh()->children_count);

        $this->post(route('employees.documents.store', $employee), [
            'category' => 'Kartu Keluarga',
            'title' => 'KK Terbaru Anak Ke-2',
            'recorded_at' => '2026-12-01',
            'change_note' => 'Update KK penambahan anak ke-2',
            'file' => UploadedFile::fake()->create('kk-baru.pdf', 120, 'application/pdf'),
        ])->assertRedirect(route('employees.show', ['employee' => $employee->id, 'tab' => 'documents']));

        $doc = EmployeeDocument::where('employee_id', $employee->id)->firstOrFail();
        $this->assertTrue(Storage::disk('public')->exists($doc->file_path));

        $this->delete(route('employees.documents.destroy', [$employee, $doc]))
            ->assertRedirect(route('employees.show', ['employee' => $employee->id, 'tab' => 'documents']));
        $this->assertDatabaseMissing('employee_documents', ['id' => $doc->id]);

        $this->post(route('employees.evaluations.store', $employee), [
            'period' => '2026-S2',
            'target_achievement' => 91,
            'workload_score' => 78,
            'performance_score' => 90,
            'competency_score' => 92,
            'competency_summary' => 'Capaian riset sangat baik.',
            'progress_status' => 'Selesai',
        ])->assertRedirect(route('employees.show', ['employee' => $employee->id, 'tab' => 'evaluations']));

        $eval = EmployeeEvaluation::where('employee_id', $employee->id)->firstOrFail();
        $this->delete(route('employees.evaluations.destroy', [$employee, $eval]))
            ->assertRedirect(route('employees.show', ['employee' => $employee->id, 'tab' => 'evaluations']));

        $this->delete(route('employees.destroy', $employee))
            ->assertRedirect(route('employees.index'));
        $this->assertDatabaseMissing('employees', ['id' => $employee->id]);
    }

    public function test_units_crud_and_delete_protection_when_occupied(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->get(route('units.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Units/Index')
                ->where('units.total', 5)
                ->has('units.data', 5)
            );

        $occupiedUnit = Unit::where('code', 'FTI')->firstOrFail();
        $this->delete(route('units.destroy', $occupiedUnit))
            ->assertRedirect(route('units.index'))
            ->assertSessionHas('error');

        $this->assertDatabaseHas('units', ['id' => $occupiedUnit->id]);

        $this->post(route('units.store'), [
            'code' => 'LPPM',
            'name' => 'Lembaga Penelitian dan Pengabdian Masyarakat',
            'ideal_capacity' => 4,
            'description' => 'Mengelola hibah riset dan pengabdian.',
        ])->assertRedirect(route('units.index'));

        $newUnit = Unit::where('code', 'LPPM')->firstOrFail();

        $this->put(route('units.update', $newUnit), [
            'code' => 'LPPM',
            'name' => 'Lembaga Penelitian dan Pengabdian',
            'ideal_capacity' => 5,
            'description' => 'Diperbarui.',
        ])->assertRedirect(route('units.index'));

        $this->delete(route('units.destroy', $newUnit))
            ->assertRedirect(route('units.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('units', ['id' => $newUnit->id]);
    }
}
