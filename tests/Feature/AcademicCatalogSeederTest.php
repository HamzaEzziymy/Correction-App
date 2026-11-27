<?php

namespace Tests\Feature;

use App\Models\Filiere;
use Database\Seeders\AcademicCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicCatalogSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_official_medicine_catalogue_seeds_related_program_data_once(): void
    {
        $this->seed(AcademicCatalogSeeder::class);
        $this->seed(AcademicCatalogSeeder::class);

        $filiere = Filiere::query()
            ->with('niveaux.modules.elements')
            ->where('code', 'MED')
            ->firstOrFail();

        $this->assertSame('Français', $filiere->language);
        $this->assertSame('Docteur en médecine', $filiere->diploma);
        $this->assertSame('BAC+8', $filiere->academic_level);
        $this->assertSame(84, $filiere->duration_months);
        $this->assertCount(1, $filiere->niveaux);
        $this->assertCount(10, $filiere->niveaux[0]->modules);
        $this->assertSame(
            'Transports membranaires',
            $filiere->niveaux[0]->modules
                ->firstWhere('code', 'BIOPHYSIQUE')
                ->elements[0]->name,
        );
    }
}
