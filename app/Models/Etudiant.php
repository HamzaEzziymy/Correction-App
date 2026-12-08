<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Etudiant extends Model
{
    use HasFactory;

    protected $table = 'Etudiants';
    protected $primaryKey = 'id_etudiant';
    public $timestamps = true; // Explicitly enable timestamps

    protected $fillable = [
        'id_module',
        'CNE',
        'nom',
        'prenom',
        'date_naissance',
        'type_inscription',
        'code_grille',
        'code_anonymat',
        'note',
        'note_max',
        'custom_fields',
    ];

    protected $casts = [
        'id_module' => 'integer',
        'date_naissance' => 'date:Y-m-d',
        'note' => 'decimal:2',
        'note_max' => 'decimal:2',
        'custom_fields' => 'array',
    ];

    protected $appends = ['note_percentage', 'note_over_20'];

    /**
     * Calculate the percentage of the note
     */
    public function getNotePercentageAttribute(): ?float
    {
        if ($this->note !== null && $this->note_max !== null && $this->note_max > 0) {
            return round(($this->note / $this->note_max) * 100, 2);
        }
        return null;
    }

    /**
     * Get the normalized note out of 20
     */
    public function getNoteOver20Attribute(): ?float
    {
        if ($this->note !== null && $this->note_max !== null && $this->note_max > 0) {
            return round(($this->note / $this->note_max) * 20, 2);
        }
        return null;
    }

    // ─── Relationships ───────────────────────────────────────────────────────────

    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class, 'id_module', 'id_module');
    }
}
