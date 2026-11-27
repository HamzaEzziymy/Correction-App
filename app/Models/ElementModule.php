<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ElementModule extends Model
{
    use HasFactory;

    protected $table = 'Elements_Module';
    protected $primaryKey = 'id_element';

    protected $fillable = [
        'id_module',
        'type_element',
        'nom_element',
        'coefficient_element',
        'seuil_validation',
        'est_obligatoire',
    ];

    protected $casts = [
        'id_module'           => 'integer',
        'est_obligatoire'     => 'boolean',
        'coefficient_element' => 'decimal:2',
        'seuil_validation'    => 'decimal:2',
    ];

    protected $appends = ['id', 'name', 'code', 'module_id'];

    public function getIdAttribute(): ?int
    {
        return $this->attributes['id_element'] ?? null;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['nom_element'] ?? null;
    }

    public function getCodeAttribute(): ?string
    {
        return $this->attributes['type_element'] ?? null;
    }

    public function getModuleIdAttribute(): ?int
    {
        return $this->attributes['id_module'] ?? null;
    }

    // ─── Relationships ───────────────────────────────────────────────────────────

    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class, 'id_module', 'id_module');
    }
}
