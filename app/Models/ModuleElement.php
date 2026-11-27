<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModuleElement extends Model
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
        'est_obligatoire' => 'boolean',
        'coefficient_element' => 'decimal:2',
        'seuil_validation' => 'decimal:2',
    ];

    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class, 'id_module', 'id_module');
    }
}
