<?php

namespace Database\Seeders;

use App\Models\Filiere;
use Illuminate\Database\Seeder;

class AcademicCatalogSeeder extends Seeder
{
    public function run(): void
    {
        $filiere = Filiere::query()->firstOrCreate(
            ['code_filiere' => 101],
            [
                'nom_filiere' => 'Doctorat en Médecine',
            ],
        );

        $niveau = $filiere->niveaux()->firstOrCreate(
            ['code_niveau' => 'MED-1'],
            [
                'nom_niveau' => 'Première année',
                'semestre' => 1,
                'credits_requis' => 60,
            ],
        );

        $semestre1 = $niveau->semestres()->firstOrCreate(
            ['code_semestre' => 'S1'],
            [
                'nom_semestre' => 'Semestre 1',
                'credits_requis' => 30,
            ],
        );

        $module = $semestre1->modules()->firstOrCreate(
            ['code_module' => 'BIOPHYSIQUE'],
            [
                'nom_module' => 'Biophysique',
                'abreviation_module' => 'BIOPHYS',
                'nature' => 'MJ',
                'quadrimestre' => 1,
                'seuil_validation' => 10.00,
                'coefficient_module' => 2.00,
                'credits_requis' => 6,
                'description' => 'Module de biophysique générale et médicale.',
            ],
        );

        $module->elements()->firstOrCreate(
            ['nom_element' => 'Transports membranaires'],
            [
                'type_element' => 'COURS',
                'coefficient_element' => 1.00,
                'seuil_validation' => 10.00,
                'est_obligatoire' => true,
            ],
        );
    }
}
