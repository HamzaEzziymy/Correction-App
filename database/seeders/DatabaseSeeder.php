<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // Seeder pour les filières médicales avec niveaux et semestres
        $this->call(MedicalFilieresSeeder::class);

        // Seeder pour le catalogue académique (exemple)
        // $this->call(AcademicCatalogSeeder::class);

        // Créer un utilisateur de test (seulement s'il n'existe pas déjà)
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => bcrypt('password'),
            ]
        );
    }
}
