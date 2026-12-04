<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Etudiant;

class Module extends Model
{
    use HasFactory;

    protected $table = 'Modules';
    protected $primaryKey = 'id_module';

    protected $fillable = [
        'code_module',
        'nom_module',
        'abreviation_module',
        'nature',
        'id_semestre',
        'quadrimestre',
        'seuil_validation',
        'coefficient_module',
        'credits_requis',
        'description',
    ];

    protected $casts = [
        'id_semestre'        => 'integer',
        'quadrimestre'       => 'integer',
        'credits_requis'     => 'integer',
        'seuil_validation'   => 'decimal:2',
        'coefficient_module' => 'decimal:2',
    ];

    protected $appends = ['id', 'name', 'code', 'semestre_id'];

    public function getIdAttribute(): ?int
    {
        return $this->attributes['id_module'] ?? null;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['nom_module'] ?? null;
    }

    public function getCodeAttribute(): ?string
    {
        return $this->attributes['code_module'] ?? null;
    }

    public function getSemestreIdAttribute(): ?int
    {
        return $this->attributes['id_semestre'] ?? null;
    }

    // ─── Relationships ───────────────────────────────────────────────────────────

    public function semestre(): BelongsTo
    {
        return $this->belongsTo(Semestre::class, 'id_semestre', 'id_semestre');
    }

    public function elements(): HasMany
    {
        return $this->hasMany(ElementModule::class, 'id_module', 'id_module');
    }

    public function etudiants(): HasMany
    {
        return $this->hasMany(Etudiant::class, 'id_module', 'id_module');
    }
}
