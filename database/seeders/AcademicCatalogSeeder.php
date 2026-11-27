<?php

namespace Database\Seeders;

use App\Models\Filiere;
use Illuminate\Database\Seeder;

class AcademicCatalogSeeder extends Seeder
{
    public function run(): void
    {
        // Sources: https://www.usmba.ac.ma/~formations/formation_visualisation_u.php?n_form=91
        // https://ww2.fmp-usmba.ac.ma/modules-annees1/
        // https://ww2.fmp-usmba.ac.ma/enseignement/cours/programme-des-cours/
        $filiere = Filiere::query()->firstOrCreate(
            ['code' => 'MED'],
            [
                'name' => 'Doctorat en Médecine',
                'language' => 'Français',
                'discipline' => 'Médecine et pharmacie',
                'diploma' => 'Docteur en médecine',
                'academic_level' => 'BAC+8',
                'duration_months' => 84,
                'objectives' => implode("\n", [
                    'Former des médecins généralistes et spécialistes afin de répondre aux besoins de la société.',
                    'Assurer la formation continue des médecins des secteurs public et privé.',
                    'Développer la recherche médicale dans le respect de l’éthique.',
                ]),
            ],
        );

        $niveau = $filiere->niveaux()->firstOrCreate(
            ['code' => 'MED-1'],
            ['name' => 'Première année'],
        );

        $modules = [
            ['code' => 'SANTE-PUBLIQUE', 'name' => 'Santé publique'],
            ['code' => 'ANATOMIE-I', 'name' => 'Anatomie I'],
            ['code' => 'CHIMIE-BIOCHIMIE', 'name' => 'Chimie et biochimie'],
            ['code' => 'COMMUNICATION-LANGUES', 'name' => 'Communication et langues'],
            [
                'code' => 'METHODOLOGIE-TERMINOLOGIE',
                'name' => 'Méthodologie d’apprentissage et terminologie',
            ],
            ['code' => 'BIOLOGIE', 'name' => 'Biologie'],
            [
                'code' => 'HISTOLOGIE-EMBRYOLOGIE-I',
                'name' => 'Histologie et embryologie I',
            ],
            ['code' => 'ANATOMIE-II', 'name' => 'Anatomie II'],
            ['code' => 'BIOPHYSIQUE', 'name' => 'Biophysique'],
            [
                'code' => 'HISTOIRE-MEDECINE-PSYCHOSOCIOLOGIE',
                'name' => 'Histoire de la médecine et psychosociologie',
            ],
        ];

        foreach ($modules as $moduleData) {
            $niveau->modules()->firstOrCreate(
                ['code' => $moduleData['code']],
                ['name' => $moduleData['name']],
            );
        }

        $biophysique = $niveau->modules()->where('code', 'BIOPHYSIQUE')->firstOrFail();
        $biophysique->elements()->firstOrCreate(
            ['code' => 'BIOPHYSIQUE-CH1'],
            ['name' => 'Transports membranaires'],
        );
    }
}
