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
        'nom_filiere',
        'code_filiere',
    ];

    protected $casts = [
        'code_filiere' => 'integer',
    ];

    protected $appends = ['id', 'name', 'code'];

    public function getIdAttribute(): ?int
    {
        return $this->attributes['id_filiere'] ?? null;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['nom_filiere'] ?? null;
    }

    public function getCodeAttribute(): ?string
    {
        return isset($this->attributes['code_filiere'])
            ? (string) $this->attributes['code_filiere']
            : null;
    }

    public function niveaux(): HasMany
    {
        return $this->hasMany(Niveau::class, 'id_filiere', 'id_filiere');
    }
}
