<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('unit_id')->constrained('units')->restrictOnDelete();
            $table->string('nip', 30)->unique();
            $table->string('name', 150);
            $table->string('email', 150)->unique();
            $table->date('birth_date');
            $table->string('family_card_number', 30);
            $table->unsignedSmallInteger('children_count')->default(0);
            $table->enum('education_grade', ['D3', 'S1', 'S2', 'S3']);
            $table->enum('functional_position', [
                'Staf/Tendik',
                'Asisten Ahli',
                'Lektor',
                'Lektor Kepala',
                'Guru Besar',
            ]);
            $table->text('tupoksi');
            $table->unsignedTinyInteger('retirement_age')->default(60);
            $table->enum('status', ['Aktif', 'Cuti', 'Pensiun'])->default('Aktif');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
