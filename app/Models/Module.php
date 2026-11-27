<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        'id_niveau',
        'id_semestre',
        'quadrimestre',
        'seuil_validation',
        'coefficient_module',
        'credits_requis',
        'description',
    ];

    public function niveau(): BelongsTo
    {
        return $this->belongsTo(Niveau::class, 'id_niveau', 'id_niveau');
    }

    public function semestre(): BelongsTo
    {
        return $this->belongsTo(Semestre::class, 'id_semestre', 'id_semestre');
    }

    public function elements(): HasMany
    {
        return $this->hasMany(ModuleElement::class, 'id_module', 'id_module');
    }
}
