<?php

namespace App\Http\Controllers;

use App\Models\Filiere;
use App\Models\Module;
use App\Models\ModuleElement;
use App\Models\Niveau;
use App\Models\Semestre;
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
            ->with([
                'niveaux' => function ($query) {
                    $query->orderBy('semestre')->orderBy('nom_niveau')
                        ->with([
                            'semestres' => function ($sq) {
                                $sq->orderBy('code_semestre')
                                    ->with([
                                        'modules' => function ($mq) {
                                            $mq->orderBy('code_module')
                                                ->with([
                                                    'elements' => function ($eq) {
                                                        $eq->orderBy('nom_element');
                                                    }
                                                ]);
                                        }
                                    ]);
                            }
                        ]);
                }
            ])
            ->orderBy('nom_filiere')
            ->get();

        $activeView = $request->query('view', 'cascade'); // 'cascade' | 'modules_table'

        $allNiveauxCount = $filieres->sum(fn ($f) => $f->niveaux->count());
        $allSemestresCount = $filieres->sum(fn ($f) => $f->niveaux->sum(fn ($n) => $n->semestres->count()));
        $allModulesCount = $filieres->sum(fn ($f) => $f->niveaux->sum(fn ($n) => $n->semestres->sum(fn ($s) => $s->modules->count())));
        $allElementsCount = $filieres->sum(fn ($f) => $f->niveaux->sum(fn ($n) => $n->semestres->sum(fn ($s) => $s->modules->sum(fn ($m) => $m->elements->count()))));

        return Inertia::render('AcademicCatalog/Index', [
            'filieres' => $filieres,
            'success' => session('success'),
            'view' => $activeView,
            'stats' => [
                'filieres' => $filieres->count(),
                'niveaux' => $allNiveauxCount,
                'semestres' => $allSemestresCount,
                'modules' => $allModulesCount,
                'elements' => $allElementsCount,
            ],
        ]);
    }

    // ── Structure Académique page (Filières → Niveaux → Semestres) ─────────
    public function structure(): Response
    {
        $filieres = Filiere::query()
            ->with([
                'niveaux' => function ($q) {
                    $q->orderBy('semestre')->orderBy('nom_niveau')
                        ->with([
                            'semestres' => fn ($sq) => $sq->withCount('modules')->orderBy('code_semestre'),
                        ]);
                },
            ])
            ->orderBy('nom_filiere')
            ->get();

        return Inertia::render('StructureAcademique/Index', [
            'filieres' => $filieres,
            'success'  => session('success'),
        ]);
    }

    // ── Modules & Éléments page ─────────────────────────────────────────────
    public function modulesElements(Request $request): Response
    {
        $modules = Module::query()
            ->with([
                'elements' => fn ($q) => $q->orderBy('nom_element'),
                'semestre.niveau.filiere',
            ])
            ->orderBy('code_module')
            ->get();

        $semestres = Semestre::query()
            ->with('niveau.filiere')
            ->orderBy('code_semestre')
            ->get();

        return Inertia::render('ModulesElements/Index', [
            'modules'         => $modules,
            'semestres'       => $semestres,
            'initialSemestre' => $request->query('semestre'),
            'success'         => session('success'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $type = $request->validate([
            'type' => ['required', Rule::in(['filiere', 'niveau', 'semestre', 'module', 'element'])],
        ])['type'];

        $modelClass = $this->modelClass($type);
        $data = $this->validatedData($request, $type);

        $modelClass::query()->create($data);

        return back()->with('success', ucfirst($type) . ' ajouté(e) avec succès.');
    }

    public function update(Request $request, string $type, int $id): RedirectResponse
    {
        abort_unless(in_array($type, ['filiere', 'niveau', 'semestre', 'module', 'element'], true), 404);

        $modelClass = $this->modelClass($type);
        $model = $modelClass::query()->findOrFail($id);
        $data = $this->validatedData($request, $type, $model);

        $model->update($data);

        return back()->with('success', 'Modifications enregistrées avec succès.');
    }

    public function destroy(string $type, int $id): RedirectResponse
    {
        abort_unless(in_array($type, ['filiere', 'niveau', 'semestre', 'module', 'element'], true), 404);

        $modelClass = $this->modelClass($type);
        $modelClass::query()->findOrFail($id)->delete();

        return back()->with('success', 'Élément supprimé avec succès.');
    }

    private function modelClass(string $type): string
    {
        return match ($type) {
            'filiere' => Filiere::class,
            'niveau' => Niveau::class,
            'semestre' => Semestre::class,
            'module' => Module::class,
            'element' => ModuleElement::class,
        };
    }

    private function validatedData(Request $request, string $type, ?Model $model = null): array
    {
        return match ($type) {
            'filiere' => $this->validateFiliere($request, $model),
            'niveau' => $this->validateNiveau($request, $model),
            'semestre' => $this->validateSemestre($request, $model),
            'module' => $this->validateModule($request, $model),
            'element' => $this->validateElement($request, $model),
        };
    }

    private function validateFiliere(Request $request, ?Model $model = null): array
    {
        $codeRule = Rule::unique('Filieres', 'code_filiere');
        if ($model) {
            $codeRule->ignore($model->getKey(), 'id_filiere');
        }

        return $request->validate([
            'nom_filiere'  => ['required', 'string', 'max:100'],
            'code_filiere' => ['nullable', 'integer', $codeRule],
        ]);
    }

    private function validateNiveau(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'id_filiere' => ['nullable', 'integer', Rule::exists('Filieres', 'id_filiere')],
            'nom_niveau' => ['required', 'string', 'max:100'],
            'code_niveau' => ['required', 'string', 'max:20'],
            'semestre' => ['required', 'integer', 'min:1'],
            'credits_requis' => ['required', 'integer', 'min:0'],
        ]);
    }

    private function validateSemestre(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'id_niveau' => ['nullable', 'integer', Rule::exists('Niveaux', 'id_niveau')],
            'nom_semestre' => ['required', 'string', 'max:100'],
            'code_semestre' => ['required', 'string', 'max:20'],
            'credits_requis' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    private function validateModule(Request $request, ?Model $model = null): array
    {
        $codeRule = Rule::unique('Modules', 'code_module');
        if ($model) {
            $codeRule->ignore($model->getKey(), 'id_module');
        }

        return $request->validate([
            'id_semestre' => ['nullable', 'integer', Rule::exists('Semestres', 'id_semestre')],
            'nom_module' => ['required', 'string', 'max:100'],
            'code_module' => ['required', 'string', 'max:20', $codeRule],
            'abreviation_module' => ['required', 'string', 'max:100'],
            'nature' => ['required', 'string', 'max:100'],
            'quadrimestre' => ['required', 'integer', Rule::in([1, 2])],
            'seuil_validation' => ['nullable', 'numeric', 'between:0,20'],
            'coefficient_module' => ['required', 'numeric', 'min:0'],
            'credits_requis' => ['nullable', 'integer', 'min:0'],
            'description' => ['nullable', 'string', 'max:5000'],
        ]);
    }

    private function validateElement(Request $request, ?Model $model = null): array
    {
        return $request->validate([
            'id_module' => ['required', 'integer', Rule::exists('Modules', 'id_module')],
            'nom_element' => ['required', 'string', 'max:100'],
            'type_element' => ['nullable', 'string', Rule::in(['COURS', 'TD', 'TP', 'STAGE'])],
            'coefficient_element' => ['required', 'numeric', 'min:0'],
            'seuil_validation' => ['nullable', 'numeric', 'between:0,20'],
            'est_obligatoire' => ['boolean'],
        ]);
    }
}
