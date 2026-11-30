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
use Illuminate\Support\Facades\DB;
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
            ->orderBy('code_filiere')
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

        $filieres = Filiere::query()
            ->with([
                'niveaux' => function ($q) {
                    $q->orderBy('semestre')->orderBy('nom_niveau')
                        ->with([
                            'semestres' => fn ($sq) => $sq->orderBy('code_semestre'),
                        ]);
                }
            ])
            ->orderBy('nom_filiere')
            ->get();

        return Inertia::render('ModulesElements/Index', [
            'modules'         => $modules,
            'semestres'       => $semestres,
            'filieres'        => $filieres,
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

    public function importModules(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id_semestre' => ['nullable', 'integer', Rule::exists('Semestres', 'id_semestre')],
            'mode' => ['nullable', Rule::in(['upsert', 'create_only'])],
            'rows' => ['required', 'array', 'min:1'],
            'rows.*.code_module' => ['required', 'string', 'max:20'],
            'rows.*.nom_module' => ['required', 'string', 'max:100'],
            'rows.*.abreviation_module' => ['nullable', 'string', 'max:100'],
            'rows.*.nature' => ['nullable', 'string', 'max:100'],
            'rows.*.quadrimestre' => ['nullable', 'integer', Rule::in([1, 2])],
            'rows.*.seuil_validation' => ['nullable', 'numeric', 'between:0,20'],
            'rows.*.coefficient_module' => ['nullable', 'numeric', 'min:0'],
            'rows.*.credits_requis' => ['nullable', 'integer', 'min:0'],
            'rows.*.description' => ['nullable', 'string', 'max:5000'],
            'rows.*.id_semestre' => ['nullable', 'integer', Rule::exists('Semestres', 'id_semestre')],
            'rows.*.code_semestre' => ['nullable', 'string', 'max:20'],
            'rows.*.nom_element' => ['nullable', 'string', 'max:100'],
            'rows.*.type_element' => ['nullable', 'string', Rule::in(['COURS', 'TD', 'TP', 'STAGE'])],
            'rows.*.coefficient_element' => ['nullable', 'numeric', 'min:0'],
            'rows.*.seuil_element' => ['nullable', 'numeric', 'between:0,20'],
            'rows.*.est_obligatoire' => ['nullable', 'boolean'],
        ]);

        $defaultSemestreId = $validated['id_semestre'] ?? null;
        $mode = $validated['mode'] ?? 'upsert';
        $semestresByCode = Semestre::query()->get()->keyBy(fn (Semestre $s) => strtoupper(trim($s->code_semestre)));
        $semestresById = Semestre::query()->get()->keyBy('id_semestre');

        $stats = [
            'modules_created' => 0,
            'modules_updated' => 0,
            'modules_skipped' => 0,
            'elements_created' => 0,
            'elements_updated' => 0,
        ];

        $processedModules = [];

        DB::transaction(function () use ($validated, $defaultSemestreId, $mode, $semestresByCode, $semestresById, &$stats, &$processedModules) {
            foreach ($validated['rows'] as $index => $row) {
                $semestre = null;
                if (! empty($row['id_semestre'])) {
                    $semestre = $semestresById->get((int) $row['id_semestre']);
                } elseif (! empty($row['code_semestre'])) {
                    $semestre = $semestresByCode->get(strtoupper(trim($row['code_semestre'])));
                } elseif ($defaultSemestreId) {
                    $semestre = $semestresById->get((int) $defaultSemestreId);
                }

                if (! $semestre) {
                    abort(422, 'Ligne ' . ($index + 1) . ' : aucun semestre valide trouvé pour ce module.');
                }

                $codeModule = trim($row['code_module']);

                if (! isset($processedModules[$codeModule])) {
                    $existing = Module::query()->where('code_module', $codeModule)->first();

                    if ($existing && $mode === 'create_only') {
                        $processedModules[$codeModule] = $existing;
                        $stats['modules_skipped']++;
                    } else {
                        $moduleData = [
                            'id_semestre' => $semestre->id_semestre,
                            'id_niveau' => $semestre->id_niveau,
                            'nom_module' => trim($row['nom_module']),
                            'abreviation_module' => ! empty($row['abreviation_module'])
                                ? trim($row['abreviation_module'])
                                : $codeModule,
                            'nature' => ! empty($row['nature']) ? strtoupper(trim($row['nature'])) : 'MJ',
                            'quadrimestre' => (int) ($row['quadrimestre'] ?? 1),
                            'seuil_validation' => $row['seuil_validation'] ?? 10.00,
                            'coefficient_module' => $row['coefficient_module'] ?? 1.00,
                            'credits_requis' => $row['credits_requis'] ?? null,
                            'description' => $row['description'] ?? null,
                        ];

                        if ($existing) {
                            $existing->update($moduleData);
                            $processedModules[$codeModule] = $existing;
                            $stats['modules_updated']++;
                        } else {
                            $created = Module::query()->create(array_merge(['code_module' => $codeModule], $moduleData));
                            $processedModules[$codeModule] = $created;
                            $stats['modules_created']++;
                        }
                    }
                }

                $module = $processedModules[$codeModule];

                if (! empty($row['nom_element'])) {
                    $nomElement = trim($row['nom_element']);
                    $elementData = [
                        'type_element' => ! empty($row['type_element']) ? strtoupper(trim($row['type_element'])) : 'COURS',
                        'coefficient_element' => $row['coefficient_element'] ?? 1.00,
                        'seuil_validation' => $row['seuil_element'] ?? 10.00,
                        'est_obligatoire' => array_key_exists('est_obligatoire', $row) ? (bool) $row['est_obligatoire'] : true,
                    ];

                    $existingElement = ModuleElement::query()
                        ->where('id_module', $module->id_module)
                        ->where('nom_element', $nomElement)
                        ->first();

                    if ($existingElement) {
                        $existingElement->update($elementData);
                        $stats['elements_updated']++;
                    } else {
                        ModuleElement::query()->create(array_merge([
                            'id_module' => $module->id_module,
                            'nom_element' => $nomElement,
                        ], $elementData));
                        $stats['elements_created']++;
                    }
                }
            }
        });

        $parts = [];
        if ($stats['modules_created'] > 0) $parts[] = "{$stats['modules_created']} module(s) créé(s)";
        if ($stats['modules_updated'] > 0) $parts[] = "{$stats['modules_updated']} module(s) mis à jour";
        if ($stats['modules_skipped'] > 0) $parts[] = "{$stats['modules_skipped']} module(s) ignoré(s)";
        if ($stats['elements_created'] > 0) $parts[] = "{$stats['elements_created']} élément(s) créé(s)";
        if ($stats['elements_updated'] > 0) $parts[] = "{$stats['elements_updated']} élément(s) mis à jour";

        $message = count($parts) > 0
            ? 'Import Excel terminé : ' . implode(', ', $parts) . '.'
            : 'Import Excel terminé.';

        return back()->with('success', $message);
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
