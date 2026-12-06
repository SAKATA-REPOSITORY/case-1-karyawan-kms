<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employee_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('period', 20);
            $table->unsignedTinyInteger('target_achievement');
            $table->unsignedTinyInteger('workload_score');
            $table->unsignedTinyInteger('performance_score');
            $table->unsignedTinyInteger('competency_score');
            $table->text('competency_summary');
            $table->enum('progress_status', ['On Track', 'Perlu Perhatian', 'Selesai'])->default('On Track');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employee_evaluations');
    }
};
