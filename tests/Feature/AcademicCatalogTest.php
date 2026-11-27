<?php

namespace Tests\Feature;

use App\Models\Filiere;
use App\Models\Module;
use App\Models\Niveau;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AcademicCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_academic_catalog_requires_authentication(): void
    {
        $this->get(route('academic-catalog.index'))
            ->assertRedirect(route('login'));
    }

    public function test_authenticated_user_can_view_academic_catalog(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('academic-catalog.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AcademicCatalog/Index')
                ->where('section', 'filieres')
                ->where('stats.filieres', 0)
                ->where('stats.niveaux', 0)
                ->where('stats.modules', 0)
                ->where('stats.elements', 0));
    }

    public function test_academic_catalog_can_open_the_modules_section(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('academic-catalog.index', ['section' => 'modules']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AcademicCatalog/Index')
                ->where('section', 'modules'));
    }

    public function test_user_can_create_nested_academic_catalog_entries(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post(route('academic-catalog.store'), [
            'type' => 'filiere',
            'name' => 'Médecine',
            'code' => 'MED',
            'language' => 'Français',
        ])->assertSessionHasNoErrors();

        $filiere = Filiere::query()->where('code', 'MED')->firstOrFail();

        $this->post(route('academic-catalog.store'), [
            'type' => 'niveau',
            'filiere_id' => $filiere->id,
            'name' => 'Première année',
            'code' => 'MED-1',
        ])->assertSessionHasNoErrors();

        $niveau = Niveau::query()->where('code', 'MED-1')->firstOrFail();

        $this->post(route('academic-catalog.store'), [
            'type' => 'module',
            'niveau_id' => $niveau->id,
            'name' => 'Anatomie',
            'code' => 'ANAT',
        ])->assertSessionHasNoErrors();

        $module = Module::query()->where('code', 'ANAT')->firstOrFail();

        $this->post(route('academic-catalog.store'), [
            'type' => 'element',
            'module_id' => $module->id,
            'name' => 'Anatomie générale',
            'code' => 'ANAT-01',
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseHas('module_elements', [
            'module_id' => $module->id,
            'code' => 'ANAT-01',
        ]);
    }

    public function test_user_can_save_additional_filiere_information(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('academic-catalog.store'), [
                'type' => 'filiere',
                'name' => 'Doctorat en Médecine',
                'code' => 'MED',
                'language' => 'Français',
                'discipline' => 'Médecine et pharmacie',
                'diploma' => 'Docteur en médecine',
                'academic_level' => 'BAC+8',
                'duration_months' => 84,
                'objectives' => 'Former des médecins.',
            ])
            ->assertSessionHasNoErrors();

        $this->assertDatabaseHas('filieres', [
            'code' => 'MED',
            'discipline' => 'Médecine et pharmacie',
            'diploma' => 'Docteur en médecine',
            'academic_level' => 'BAC+8',
            'duration_months' => 84,
            'objectives' => 'Former des médecins.',
        ]);
    }

    public function test_deleting_a_filiere_cascades_through_its_academic_structure(): void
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
        $element = $module->elements()->create([
            'name' => 'Anatomie générale',
            'code' => 'ANAT-01',
        ]);

        $this->actingAs(User::factory()->create())
            ->delete(route('academic-catalog.destroy', ['filiere', $filiere->id]))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseMissing('filieres', ['id' => $filiere->id]);
        $this->assertDatabaseMissing('niveaux', ['id' => $niveau->id]);
        $this->assertDatabaseMissing('modules', ['id' => $module->id]);
        $this->assertDatabaseMissing('module_elements', ['id' => $element->id]);
    }
}
