<?php

namespace App\Http\Controllers;

use App\Models\Filiere;
use App\Models\Module;
use App\Models\ModuleElement;
use App\Models\Niveau;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AcademicCatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $filieres = Filiere::query()
            ->with(['niveaux.modules.elements'])
            ->orderBy('name')
            ->get();
        $section = $request->query('section');

        if (! in_array($section, ['filieres', 'modules'], true)) {
            $section = 'filieres';
        }

        return Inertia::render('AcademicCatalog/Index', [
            'filieres' => $filieres,
            'success' => session('success'),
            'section' => $section,
            'stats' => [
                'filieres' => $filieres->count(),
                'niveaux' => $filieres->sum(fn (Filiere $filiere) => $filiere->niveaux->count()),
                'modules' => $filieres->sum(fn (Filiere $filiere) => $filiere->niveaux->sum(fn (Niveau $niveau) => $niveau->modules->count())),
                'elements' => $filieres->sum(fn (Filiere $filiere) => $filiere->niveaux->sum(fn (Niveau $niveau) => $niveau->modules->sum(fn (Module $module) => $module->elements->count()))),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $type = $request->validate([
            'type' => ['required', Rule::in(['filiere', 'niveau', 'module', 'element'])],
        ])['type'];

        $modelClass = $this->modelClass($type);
        $modelClass::query()->create($this->validatedData($request, $type));

        return back()->with('success', 'Élément ajouté au catalogue.');
    }

    public function update(Request $request, string $type, int $id): RedirectResponse
    {
        abort_unless(in_array($type, ['filiere', 'niveau', 'module', 'element'], true), 404);

        $modelClass = $this->modelClass($type);
        $model = $modelClass::query()->findOrFail($id);
        $model->update($this->validatedData($request, $type, $model));

        return back()->with('success', 'Modifications enregistrées.');
    }

    public function destroy(string $type, int $id): RedirectResponse
    {
        abort_unless(in_array($type, ['filiere', 'niveau', 'module', 'element'], true), 404);

        $modelClass = $this->modelClass($type);
        $modelClass::query()->findOrFail($id)->delete();

        return back()->with('success', 'Élément supprimé du catalogue.');
    }

    private function modelClass(string $type): string
    {
        return match ($type) {
            'filiere' => Filiere::class,
            'niveau' => Niveau::class,
            'module' => Module::class,
            'element' => ModuleElement::class,
        };
    }

    private function validatedData(Request $request, string $type, ?Model $model = null): array
    {
        $parentColumn = match ($type) {
            'niveau' => 'filiere_id',
            'module' => 'niveau_id',
            'element' => 'module_id',
            default => null,
        };

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50'],
        ];

        if ($type === 'filiere') {
            $rules['language'] = ['required', Rule::in(['Français', 'Arabe', 'Bilingue'])];
            $rules['discipline'] = ['nullable', 'string', 'max:255'];
            $rules['diploma'] = ['nullable', 'string', 'max:255'];
            $rules['academic_level'] = ['nullable', 'string', 'max:100'];
            $rules['duration_months'] = ['nullable', 'integer', 'min:1'];
            $rules['objectives'] = ['nullable', 'string', 'max:5000'];
            $codeRule = Rule::unique('filieres', 'code');
        } else {
            $rules[$parentColumn] = ['required', 'integer', Rule::exists(
                match ($parentColumn) {
                    'filiere_id' => 'filieres',
                    'niveau_id' => 'niveaux',
                    'module_id' => 'modules',
                },
                'id',
            )];
            $codeRule = Rule::unique(match ($type) {
                'niveau' => 'niveaux',
                'module' => 'modules',
                'element' => 'module_elements',
            }, 'code')->where($parentColumn, $request->input($parentColumn));
        }

        if ($model) {
            $codeRule->ignore($model->getKey());
        }

        $rules['code'][] = $codeRule;

        return $request->validate($rules);
    }
}
