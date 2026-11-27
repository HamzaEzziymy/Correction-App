<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Filiere extends Model
{
    use HasFactory;

    protected $table = 'Filieres';
    protected $primaryKey = 'id_filiere';

    protected $fillable = [
        'id_annee',
        'nom_filiere',
        'code_filiere',
    ];

    public function niveaux(): HasMany
    {
        return $this->hasMany(Niveau::class, 'id_filiere', 'id_filiere');
    }
}
