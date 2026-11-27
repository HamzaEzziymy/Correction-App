<?php

namespace Tests\Feature;

use App\Models\Filiere;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_displays_academic_catalog_totals(): void
    {
        $filiere = Filiere::query()->create([
            'name' => 'Médecine',
            'code' => 'MED',
            'language' => 'Français',
        ]);
        $niveau = $filiere->niveaux()->create([
            'name' => 'Première année',
            'code' => 'MED-1',
        ]);
        $module = $niveau->modules()->create([
            'name' => 'Anatomie',
            'code' => 'ANAT',
        ]);
        $module->elements()->create([
            'name' => 'Anatomie générale',
            'code' => 'ANAT-01',
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('stats.filieres', 1)
                ->where('stats.niveaux', 1)
                ->where('stats.modules', 1)
                ->where('stats.elements', 1));
    }
}
