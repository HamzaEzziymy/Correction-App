<?php

namespace Database\Seeders;

use App\Models\Module;
use App\Models\Semestre;
use Illuminate\Database\Seeder;

class ModulesSeeder extends Seeder
{
    /**
     * Seed sample modules attached to the existing semestres.
     * Maps to the structure created by MedicalFilieresSeeder:
     *   4 filières × 7 niveaux × 2 semestres = 56 semestres (codes S1–S14 × 4 filières).
     * We attach modules to the first 4 semestres (S1–S4) of each filière.
     */
    public function run(): void
    {
        // Template modules per semestre code
        $modulesParSemestre = [
            'S1' => [
                ['code' => 'BIO-101',  'nom' => 'Biologie cellulaire',       'abrev' => 'BIOCELL', 'coef' => 2.0, 'credits' => 6],
                ['code' => 'CHIM-101', 'nom' => 'Chimie générale',            'abrev' => 'CHIMGEN', 'coef' => 2.0, 'credits' => 6],
                ['code' => 'ANAT-101', 'nom' => 'Anatomie générale',          'abrev' => 'ANATGEN', 'coef' => 3.0, 'credits' => 9],
                ['code' => 'PHYS-101', 'nom' => 'Biophysique',                'abrev' => 'BIOPHYS', 'coef' => 1.5, 'credits' => 5],
                ['code' => 'HIST-101', 'nom' => 'Histologie générale',        'abrev' => 'HISTGEN', 'coef' => 1.5, 'credits' => 4],
            ],
            'S2' => [
                ['code' => 'BIO-102',  'nom' => 'Biochimie',                  'abrev' => 'BIOCHIM', 'coef' => 2.0, 'credits' => 6],
                ['code' => 'ANAT-102', 'nom' => 'Anatomie du membre supérieur','abrev' => 'ANATMS',  'coef' => 2.5, 'credits' => 7],
                ['code' => 'PHYS-102', 'nom' => 'Physiologie générale',       'abrev' => 'PHYSGEN', 'coef' => 2.0, 'credits' => 6],
                ['code' => 'MICR-101', 'nom' => 'Microbiologie générale',     'abrev' => 'MICROB',  'coef' => 1.5, 'credits' => 5],
                ['code' => 'STAT-101', 'nom' => 'Biostatistiques',            'abrev' => 'BIOSTAT', 'coef' => 1.0, 'credits' => 4],
            ],
            'S3' => [
                ['code' => 'PATH-201', 'nom' => 'Physiopathologie',           'abrev' => 'PHYSPATH','coef' => 2.5, 'credits' => 7],
                ['code' => 'ANAT-201', 'nom' => 'Anatomie du thorax',         'abrev' => 'ANATTHO', 'coef' => 2.0, 'credits' => 6],
                ['code' => 'IMMU-201', 'nom' => 'Immunologie',                'abrev' => 'IMMUNO',  'coef' => 2.0, 'credits' => 6],
                ['code' => 'GENE-201', 'nom' => 'Génétique médicale',         'abrev' => 'GENETIQ', 'coef' => 1.5, 'credits' => 5],
            ],
            'S4' => [
                ['code' => 'CARD-201', 'nom' => 'Cardiologie',                'abrev' => 'CARDIO',  'coef' => 2.5, 'credits' => 7],
                ['code' => 'RESP-201', 'nom' => 'Pneumologie',                'abrev' => 'PNEUMO',  'coef' => 2.0, 'credits' => 6],
                ['code' => 'GASTRO-201','nom'=> 'Gastro-entérologie',         'abrev' => 'GASTRO',  'coef' => 2.0, 'credits' => 6],
                ['code' => 'NEURO-201','nom' => 'Neurologie',                 'abrev' => 'NEURO',   'coef' => 2.5, 'credits' => 7],
            ],
        ];

        $created = 0;
        $skipped = 0;

        foreach ($modulesParSemestre as $codeSemestre => $moduleTemplates) {
            // Find all semestres with this code (one per filière)
            $semestres = Semestre::where('code_semestre', $codeSemestre)->get();

            if ($semestres->isEmpty()) {
                $this->command->warn("  No semestre found for code {$codeSemestre}, skipping.");
                continue;
            }

            foreach ($semestres as $semestre) {
                foreach ($moduleTemplates as $tpl) {
                    // Make the code unique per semestre to avoid unique constraint issues
                    $uniqueCode = $tpl['code'] . '-S' . $semestre->id_semestre;

                    $module = Module::firstOrCreate(
                        ['code_module' => $uniqueCode],
                        [
                            'nom_module'           => $tpl['nom'],
                            'abreviation_module'   => $tpl['abrev'],
                            'nature'               => 'MJ',
                            'id_semestre'          => $semestre->id_semestre,
                            'quadrimestre'         => 1,
                            'seuil_validation'     => 10.00,
                            'coefficient_module'   => $tpl['coef'],
                            'credits_requis'       => $tpl['credits'],
                        ]
                    );

                    $module->wasRecentlyCreated ? $created++ : $skipped++;
                }
            }
        }

        $total = Module::count();
        $this->command->info("✓ Modules created: {$created}, skipped (already exist): {$skipped}");
        $this->command->info("✓ Total modules in DB: {$total}");
    }
}
