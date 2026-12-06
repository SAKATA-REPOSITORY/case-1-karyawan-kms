<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EmployeeDocument extends Model
{
    use HasFactory;

    public const CATEGORIES = [
        'Kartu Keluarga',
        'Ijazah',
        'SK Jabatan',
        'Sertifikat Kompetensi',
    ];

    protected $fillable = [
        'employee_id',
        'category',
        'title',
        'file_path',
        'change_note',
        'recorded_at',
    ];

    protected function casts(): array
    {
        return [
            'recorded_at' => 'date',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
