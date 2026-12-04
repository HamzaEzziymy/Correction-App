<?php

use App\Http\Controllers\AcademicCatalogController;
use App\Http\Controllers\ProfileController;
use App\Models\Filiere;
use App\Models\Module;
use App\Models\ModuleElement;
use App\Models\Niveau;
use App\Models\Semestre;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard', [
        'stats' => [
            'filieres' => Filiere::query()->count(),
            'niveaux' => Niveau::query()->count(),
            'semestres' => Semestre::query()->count(),
            'modules' => Module::query()->count(),
            'elements' => ModuleElement::query()->count(),
        ],
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    // Redirect legacy /academic-catalog URL to Structure Académique
    Route::redirect('/academic-catalog', '/structure')->name('academic-catalog.index');

    Route::post('/academic-catalog/import-modules', [AcademicCatalogController::class, 'importModules'])
        ->name('academic-catalog.import-modules');
    Route::post('/academic-catalog', [AcademicCatalogController::class, 'store'])
        ->name('academic-catalog.store');
    Route::put('/academic-catalog/{type}/{id}', [AcademicCatalogController::class, 'update'])
        ->name('academic-catalog.update');
    Route::delete('/academic-catalog/{type}/{id}', [AcademicCatalogController::class, 'destroy'])
        ->name('academic-catalog.destroy');

    // ── Structure Académique (Filières → Niveaux → Semestres) ───────────────
    Route::get('/structure', [AcademicCatalogController::class, 'structure'])
        ->name('structure.index');

    // ── Modules & Éléments ──────────────────────────────────────────────────
    Route::get('/modules-elements', [AcademicCatalogController::class, 'modulesElements'])
        ->name('modules-elements.index');

    // ── Étudiants (Students) ───────────────────────────────────────────────
    Route::get('/etudiants', [\App\Http\Controllers\EtudiantController::class, 'index'])
        ->name('etudiants.index');
    Route::post('/etudiants', [\App\Http\Controllers\EtudiantController::class, 'store'])
        ->name('etudiants.store');
    Route::get('/etudiants/export', [\App\Http\Controllers\EtudiantController::class, 'export'])
        ->name('etudiants.export');
    Route::post('/etudiants/bulk-import', [\App\Http\Controllers\EtudiantController::class, 'bulkImport'])
        ->name('etudiants.bulk-import');
    Route::put('/etudiants/{etudiant}', [\App\Http\Controllers\EtudiantController::class, 'update'])
        ->name('etudiants.update');
    Route::delete('/etudiants/{etudiant}', [\App\Http\Controllers\EtudiantController::class, 'destroy'])
        ->name('etudiants.destroy');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
