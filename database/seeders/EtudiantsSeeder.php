<?php

namespace Database\Seeders;

use App\Models\Etudiant;
use App\Models\Module;
use Illuminate\Database\Seeder;

class EtudiantsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get a few modules to assign students to
        $modules = Module::limit(3)->get();

        if ($modules->isEmpty()) {
            $this->command->warn('No modules found. Please run AcademicCatalogSeeder first.');
            return;
        }

        $students = [
            [
                'id_module' => $modules[0]->id_module ?? null,
                'CNE' => 'K1234567',
                'nom' => 'ALAMI',
                'prenom' => 'Mohammed',
                'code_grille' => 'GR-2024-001',
                'code_anonymat' => 'ANON-001',
                'note' => 15.5,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'm.alami@student.ac.ma',
                    'telephone' => '0612345678',
                    'groupe_td' => 'TD1',
                ],
            ],
            [
                'id_module' => $modules[0]->id_module ?? null,
                'CNE' => 'K2345678',
                'nom' => 'BENNANI',
                'prenom' => 'Fatima',
                'code_grille' => 'GR-2024-002',
                'code_anonymat' => 'ANON-002',
                'note' => 17.25,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'f.bennani@student.ac.ma',
                    'telephone' => '0623456789',
                    'groupe_td' => 'TD1',
                ],
            ],
            [
                'id_module' => $modules[0]->id_module ?? null,
                'CNE' => 'K3456789',
                'nom' => 'CHAKIR',
                'prenom' => 'Youssef',
                'code_grille' => 'GR-2024-003',
                'code_anonymat' => 'ANON-003',
                'note' => 12.0,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'y.chakir@student.ac.ma',
                    'groupe_td' => 'TD2',
                ],
            ],
            [
                'id_module' => $modules[1]->id_module ?? null,
                'CNE' => 'K4567890',
                'nom' => 'DARIF',
                'prenom' => 'Salma',
                'code_grille' => 'GR-2024-004',
                'code_anonymat' => 'ANON-004',
                'note' => 14.75,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 's.darif@student.ac.ma',
                    'telephone' => '0634567890',
                    'groupe_td' => 'TD2',
                    'adresse' => 'Casablanca',
                ],
            ],
            [
                'id_module' => $modules[1]->id_module ?? null,
                'CNE' => 'K5678901',
                'nom' => 'EL AMRANI',
                'prenom' => 'Karim',
                'code_grille' => 'GR-2024-005',
                'code_anonymat' => 'ANON-005',
                'note' => 8.5,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'k.elamrani@student.ac.ma',
                    'groupe_td' => 'TD1',
                ],
            ],
            [
                'id_module' => $modules[1]->id_module ?? null,
                'CNE' => 'K6789012',
                'nom' => 'FASSI',
                'prenom' => 'Leila',
                'code_grille' => 'GR-2024-006',
                'code_anonymat' => 'ANON-006',
                'note' => 16.0,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'l.fassi@student.ac.ma',
                    'telephone' => '0645678901',
                    'groupe_td' => 'TD1',
                    'nationalite' => 'Marocaine',
                ],
            ],
            [
                'id_module' => $modules[2]->id_module ?? null,
                'CNE' => 'K7890123',
                'nom' => 'GHAZI',
                'prenom' => 'Omar',
                'code_grille' => 'GR-2024-007',
                'code_anonymat' => 'ANON-007',
                'note' => 13.25,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'o.ghazi@student.ac.ma',
                    'groupe_td' => 'TD2',
                ],
            ],
            [
                'id_module' => $modules[2]->id_module ?? null,
                'CNE' => 'K8901234',
                'nom' => 'HASSANI',
                'prenom' => 'Nadia',
                'code_grille' => 'GR-2024-008',
                'code_anonymat' => 'ANON-008',
                'note' => 18.5,
                'note_max' => 20,
                'custom_fields' => [
                    'email' => 'n.hassani@student.ac.ma',
                    'telephone' => '0656789012',
                    'groupe_td' => 'TD2',
                    'mention' => 'Très Bien',
                ],
            ],
            [
                'id_module' => null, // Student without assigned module
                'CNE' => 'K9012345',
                'nom' => 'IDRISSI',
                'prenom' => 'Hamza',
                'code_grille' => 'GR-2024-009',
                'code_anonymat' => 'ANON-009',
                'note' => null,
                'note_max' => null,
                'custom_fields' => [
                    'email' => 'h.idrissi@student.ac.ma',
                    'telephone' => '0667890123',
                    'statut' => 'Inscrit',
                ],
            ],
            [
                'id_module' => null, // Student without assigned module
                'CNE' => 'K0123456',
                'nom' => 'JAMAL',
                'prenom' => 'Souad',
                'code_grille' => 'GR-2024-010',
                'code_anonymat' => 'ANON-010',
                'note' => null,
                'note_max' => null,
                'custom_fields' => [
                    'email' => 's.jamal@student.ac.ma',
                    'statut' => 'Inscrit',
                ],
            ],
        ];

        foreach ($students as $student) {
            Etudiant::create($student);
        }

        $this->command->info('✓ Created ' . count($students) . ' sample students');
    }
}
