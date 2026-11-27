<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Semestre extends Model
{
    use HasFactory;

    protected $table = 'Semestres';
    protected $primaryKey = 'id_semestre';

    protected $fillable = [
        'code_semestre',
        'nom_semestre',
        'id_niveau',
        'credits_requis',
    ];

    protected $casts = [
        'id_niveau'      => 'integer',
        'credits_requis' => 'integer',
    ];

    protected $appends = ['id', 'name', 'code', 'niveau_id'];

    public function getIdAttribute(): ?int
    {
        return $this->attributes['id_semestre'] ?? null;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['nom_semestre'] ?? null;
    }

    public function getCodeAttribute(): ?string
    {
        return $this->attributes['code_semestre'] ?? null;
    }

    public function getNiveauIdAttribute(): ?int
    {
        return $this->attributes['id_niveau'] ?? null;
    }

    // ─── Relationships ───────────────────────────────────────────────────────────

    public function niveau(): BelongsTo
    {
        return $this->belongsTo(Niveau::class, 'id_niveau', 'id_niveau');
    }

    public function modules(): HasMany
    {
        return $this->hasMany(Module::class, 'id_semestre', 'id_semestre');
    }
}
