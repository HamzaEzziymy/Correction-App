<?php

namespace App\Http\Controllers;

use App\Models\Etudiant;
use App\Models\Module;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EtudiantController extends Controller
{
    /**
     * Display a listing of students
     */
    public function index(Request $request)
    {
        $query = Etudiant::with('module.semestre.niveau.filiere');

        // Filter by module if provided
        if ($request->has('module') && $request->module) {
            $query->where('id_module', $request->module);
        }

        // Search functionality
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('CNE', 'like', "%{$search}%")
                  ->orWhere('nom', 'like', "%{$search}%")
                  ->orWhere('prenom', 'like', "%{$search}%")
                  ->orWhere('code_anonymat', 'like', "%{$search}%")
                  ->orWhere('code_grille', 'like', "%{$search}%");
            });
        }

        $etudiants = $query->orderBy('nom')->orderBy('prenom')->get();

        // Get all modules for filtering
        $modules = Module::with('semestre.niveau.filiere')
            ->orderBy('nom_module')
            ->get();

        return Inertia::render('Etudiants/Index', [
            'etudiants' => $etudiants,
            'modules' => $modules,
            'filters' => $request->only(['module', 'search']),
        ]);
    }

    /**
     * Store a newly created student
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_module' => 'nullable|exists:Modules,id_module',
            'CNE' => 'required|string|max:50',
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'date_naissance' => 'nullable|date',
            'type_inscription' => 'nullable|string|max:100',
            'code_grille' => 'nullable|string|max:50',
            'code_anonymat' => 'nullable|string|max:50',
            'note' => 'nullable|numeric|min:0|max:999.99',
            'note_max' => 'nullable|numeric|min:0|max:999.99',
            'custom_fields' => 'nullable|array',
        ]);

        // Check unique constraint: id_module + CNE combination
        $cneExists = Etudiant::where('CNE', $validated['CNE'])
            ->when(
                !empty($validated['id_module']),
                fn ($q) => $q->where('id_module', $validated['id_module']),
                fn ($q) => $q->whereNull('id_module')
            )
            ->exists();

        if ($cneExists) {
            return redirect()->back()
                ->withErrors(['CNE' => 'Un étudiant avec ce CNE existe déjà dans ce module.'])
                ->withInput();
        }

        // Check unique constraint: id_module + code_anonymat combination
        if (!empty($validated['id_module']) && !empty($validated['code_anonymat'])) {
            $exists = Etudiant::where('id_module', $validated['id_module'])
                ->where('code_anonymat', $validated['code_anonymat'])
                ->exists();
            
            if ($exists) {
                return redirect()->back()
                    ->withErrors(['code_anonymat' => 'Un étudiant avec ce code anonymat existe déjà dans ce module.'])
                    ->withInput();
            }
        }

        Etudiant::create($validated);

        return redirect()->back()->with('success', 'Étudiant créé avec succès.');
    }

    /**
     * Update the specified student
     */
    public function update(Request $request, Etudiant $etudiant)
    {
        $validated = $request->validate([
            'id_module' => 'nullable|exists:Modules,id_module',
            'CNE' => 'required|string|max:50',
            'nom' => 'required|string|max:100',
            'prenom' => 'required|string|max:100',
            'date_naissance' => 'nullable|date',
            'type_inscription' => 'nullable|string|max:100',
            'code_grille' => 'nullable|string|max:50',
            'code_anonymat' => 'nullable|string|max:50',
            'note' => 'nullable|numeric|min:0|max:999.99',
            'note_max' => 'nullable|numeric|min:0|max:999.99',
            'custom_fields' => 'nullable|array',
        ]);

        // Check unique constraint: id_module + CNE combination (excluding current record)
        $cneExists = Etudiant::where('CNE', $validated['CNE'])
            ->where('id_etudiant', '!=', $etudiant->id_etudiant)
            ->when(
                !empty($validated['id_module']),
                fn ($q) => $q->where('id_module', $validated['id_module']),
                fn ($q) => $q->whereNull('id_module')
            )
            ->exists();

        if ($cneExists) {
            return redirect()->back()
                ->withErrors(['CNE' => 'Un étudiant avec ce CNE existe déjà dans ce module.'])
                ->withInput();
        }

        // Check unique constraint: id_module + code_anonymat combination (excluding current record)
        if (!empty($validated['id_module']) && !empty($validated['code_anonymat'])) {
            $exists = Etudiant::where('id_module', $validated['id_module'])
                ->where('code_anonymat', $validated['code_anonymat'])
                ->where('id_etudiant', '!=', $etudiant->id_etudiant)
                ->exists();
            
            if ($exists) {
                return redirect()->back()
                    ->withErrors(['code_anonymat' => 'Un étudiant avec ce code anonymat existe déjà dans ce module.'])
                    ->withInput();
            }
        }

        $etudiant->update($validated);

        return redirect()->back()->with('success', 'Étudiant mis à jour avec succès.');
    }

    /**
     * Remove the specified student
     */
    public function destroy(Etudiant $etudiant)
    {
        $etudiant->delete();

        return redirect()->back()->with('success', 'Étudiant supprimé avec succès.');
    }

    /**
     * Bulk import students (for CSV/Excel import)
     */
    public function bulkImport(Request $request)
    {
        $request->validate([
            'students' => 'required|array',
            'students.*.id_module' => 'nullable|exists:Modules,id_module',
            'students.*.CNE' => 'required|string|max:50',
            'students.*.nom' => 'required|string|max:100',
            'students.*.prenom' => 'required|string|max:100',
            'students.*.date_naissance' => 'nullable|date',
            'students.*.type_inscription' => 'nullable|string|max:100',
            'students.*.code_grille' => 'nullable|string|max:50',
            'students.*.code_anonymat' => 'nullable|string|max:50',
            'students.*.note' => 'nullable|numeric',
            'students.*.note_max' => 'nullable|numeric',
            'students.*.custom_fields' => 'nullable|array',
        ]);

        $imported = 0;
        $updated = 0;
        $errors = [];
        $seenCnes = [];

        foreach ($request->students as $index => $studentData) {
            try {
                $idModule = $studentData['id_module'] ?? null;
                $cne = trim($studentData['CNE'] ?? '');
                $codeAnonymat = $studentData['code_anonymat'] ?? null;

                $batchKey = ($idModule ?? 'null') . '_' . strtolower($cne);
                if (isset($seenCnes[$batchKey])) {
                    $errors[] = "Ligne " . ($index + 1) . ": CNE {$cne} en double dans ce module.";
                    continue;
                }
                $seenCnes[$batchKey] = true;

                // Check if student with this id_module + code_anonymat combination already exists
                if ($idModule && $codeAnonymat) {
                    $existing = Etudiant::where('id_module', $idModule)
                        ->where('code_anonymat', $codeAnonymat)
                        ->first();

                    if ($existing) {
                        // Ensure updating CNE does not collide with another student in the same module
                        $cneCollision = Etudiant::where('id_module', $idModule)
                            ->where('CNE', $cne)
                            ->where('id_etudiant', '!=', $existing->id_etudiant)
                            ->exists();

                        if ($cneCollision) {
                            $errors[] = "Ligne " . ($index + 1) . ": Un autre étudiant avec le CNE {$cne} existe déjà dans ce module.";
                            continue;
                        }

                        $existing->update($studentData);
                        $updated++;
                        continue;
                    }
                }

                // Prevent duplicate CNE in the same module
                $cneExists = Etudiant::where('CNE', $cne)
                    ->when(
                        $idModule,
                        fn ($q) => $q->where('id_module', $idModule),
                        fn ($q) => $q->whereNull('id_module')
                    )
                    ->exists();

                if ($cneExists) {
                    $errors[] = "Ligne " . ($index + 1) . ": L'étudiant avec le CNE {$cne} existe déjà dans ce module.";
                    continue;
                }

                // Create new student
                Etudiant::create($studentData);
                $imported++;
            } catch (\Exception $e) {
                $errorMsg = $e->getMessage();
                
                // Simplify duplicate entry errors
                if (strpos($errorMsg, 'Duplicate entry') !== false) {
                    $nom = $studentData['nom'] ?? 'Inconnu';
                    $prenom = $studentData['prenom'] ?? '';
                    $anonymat = $studentData['code_anonymat'] ?? 'N/A';
                    $module = $studentData['id_module'] ?? 'N/A';
                    $errorMsg = "Étudiant {$nom} {$prenom} (code: {$anonymat}) existe déjà dans le module {$module}";
                }
                
                \Log::error('Failed to import student at index ' . $index, [
                    'error' => $e->getMessage(),
                    'data' => $studentData
                ]);
                $errors[] = "Ligne " . ($index + 1) . ": " . $errorMsg;
            }
        }

        // Build message
        $messageParts = [];
        if ($imported > 0) {
            $messageParts[] = "{$imported} étudiant(s) créé(s)";
        }
        if ($updated > 0) {
            $messageParts[] = "{$updated} étudiant(s) mis à jour";
        }
        if (count($errors) > 0) {
            $messageParts[] = count($errors) . " erreur(s)";
        }
        
        $message = implode(', ', $messageParts) . '.';
        
        // If nothing was imported/updated and there are errors, show as error
        if ($imported == 0 && $updated == 0 && count($errors) > 0) {
            $errorSummary = implode("\n", array_slice($errors, 0, 5));
            if (count($errors) > 5) {
                $errorSummary .= "\n... et " . (count($errors) - 5) . " autres erreurs.";
            }
            return redirect()->route('etudiants.index')->with('error', "Import échoué: {$message}\n\n" . $errorSummary);
        }

        return redirect()->route('etudiants.index')->with('success', $message);
    }

    /**
     * Export students to Excel/CSV
     */
    public function export(Request $request)
    {
        $query = Etudiant::with('module');

        if ($request->has('module') && $request->module) {
            $query->where('id_module', $request->module);
        }

        $etudiants = $query->orderBy('nom')->orderBy('prenom')->get();

        // Here you would typically use Laravel Excel package
        // For now, returning JSON that frontend can convert to CSV
        return response()->json($etudiants);
    }
}
