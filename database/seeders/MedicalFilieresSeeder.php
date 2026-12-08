<?php

namespace Database\Seeders;

use App\Models\Filiere;
use App\Models\Niveau;
use App\Models\Semestre;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class MedicalFilieresSeeder extends Seeder
{
    /**
     * Run the database seeder.
     */
    public function run(): void
    {
        DB::transaction(function () {
            // Définir les 4 filières médicales
            $filieres = [
                ['nom' => 'Médecine Français', 'code' => 'MED-FR'],
                ['nom' => 'Médecine Anglais', 'code' => 'MED-ANG'],
                ['nom' => 'Pharmacie', 'code' => 'PHR'],
                ['nom' => 'Médecine Dentaire', 'code' => 'M-DEN'],
            ];

            // Définir les 7 années
            $annees = [
                1 => 'Première année',
                2 => 'Deuxième année',
                3 => 'Troisième année',
                4 => 'Quatrième année',
                5 => 'Cinquième année',
                6 => 'Sixième année',
                7 => 'Septième année',
            ];

            foreach ($filieres as $filiereData) {
                // Créer ou récupérer la filière
                $filiere = Filiere::firstOrCreate(
                    ['code_filiere' => $filiereData['code']],
                    ['nom_filiere' => $filiereData['nom']]
                );

                $action = $filiere->wasRecentlyCreated ? 'créée' : 'existante';
                $this->command->info("✓ Filière {$action} : {$filiere->nom_filiere}");

                // Créer les 7 niveaux pour cette filière
                foreach ($annees as $anneeNum => $anneeNom) {
                    $niveau = Niveau::firstOrCreate(
                        [
                            'id_filiere' => $filiere->id_filiere,
                            'code_niveau' => "N{$anneeNum}",
                        ],
                        [
                            'nom_niveau' => $anneeNom,
                            'semestre' => $anneeNum,
                            'credits_requis' => 60, // 60 crédits ECTS par année standard
                        ]
                    );

                    $action = $niveau->wasRecentlyCreated ? 'créé' : 'existant';
                    $this->command->info("  ✓ Niveau {$action} : {$niveau->nom_niveau}");

                    // Créer les 2 semestres pour ce niveau
                    // Semestre 1
                    $semestre1 = Semestre::firstOrCreate(
                        [
                            'id_niveau' => $niveau->id_niveau,
                            'code_semestre' => "S" . (($anneeNum * 2) - 1), // S1, S3, S5, S7, S9, S11, S13
                        ],
                        [
                            'nom_semestre' => "Semestre " . (($anneeNum * 2) - 1),
                            'credits_requis' => 30, // 30 crédits par semestre
                        ]
                    );

                    $action = $semestre1->wasRecentlyCreated ? 'créé' : 'existant';
                    $this->command->info("    ✓ Semestre {$action} : {$semestre1->code_semestre}");

                    // Semestre 2
                    $semestre2 = Semestre::firstOrCreate(
                        [
                            'id_niveau' => $niveau->id_niveau,
                            'code_semestre' => "S" . ($anneeNum * 2), // S2, S4, S6, S8, S10, S12, S14
                        ],
                        [
                            'nom_semestre' => "Semestre " . ($anneeNum * 2),
                            'credits_requis' => 30, // 30 crédits par semestre
                        ]
                    );

                    $action = $semestre2->wasRecentlyCreated ? 'créé' : 'existant';
                    $this->command->info("    ✓ Semestre {$action} : {$semestre2->code_semestre}");
                }

                $this->command->newLine();
            }

            // Résumé
            $totalFilieres = Filiere::count();
            $totalNiveaux = Niveau::count();
            $totalSemestres = Semestre::count();

            $this->command->newLine();
            $this->command->info("╔════════════════════════════════════════╗");
            $this->command->info("║          RÉSUMÉ DE CRÉATION            ║");
            $this->command->info("╠════════════════════════════════════════╣");
            $this->command->info("║ Filières créées    : {$totalFilieres}                  ║");
            $this->command->info("║ Niveaux créés      : {$totalNiveaux}                 ║");
            $this->command->info("║ Semestres créés    : {$totalSemestres}                 ║");
            $this->command->info("╚════════════════════════════════════════╝");
            $this->command->newLine();
        });
    }
}
