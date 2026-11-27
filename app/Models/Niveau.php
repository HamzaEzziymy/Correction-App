<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Niveau extends Model
{
    use HasFactory;

    protected $table = 'Niveaux';
    protected $primaryKey = 'id_niveau';

    protected $fillable = [
        'code_niveau',
        'nom_niveau',
        'id_filiere',
        'semestre',
        'credits_requis',
    ];

    protected $casts = [
        'id_filiere'    => 'integer',
        'semestre'      => 'integer',
        'credits_requis'=> 'integer',
    ];

    protected $appends = ['id', 'name', 'code', 'filiere_id'];

    public function getIdAttribute(): ?int
    {
        return $this->attributes['id_niveau'] ?? null;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['nom_niveau'] ?? null;
    }

    public function getCodeAttribute(): ?string
    {
        return $this->attributes['code_niveau'] ?? null;
    }

    public function getFiliereIdAttribute(): ?int
    {
        return $this->attributes['id_filiere'] ?? null;
    }

    // ─── Relationships ───────────────────────────────────────────────────────────

    public function filiere(): BelongsTo
    {
        return $this->belongsTo(Filiere::class, 'id_filiere', 'id_filiere');
    }

    public function semestres(): HasMany
    {
        return $this->hasMany(Semestre::class, 'id_niveau', 'id_niveau');
    }
}
