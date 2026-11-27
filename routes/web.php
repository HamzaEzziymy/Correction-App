<?php

use App\Http\Controllers\AcademicCatalogController;
use App\Http\Controllers\ProfileController;
use App\Models\Filiere;
use App\Models\Module;
use App\Models\ModuleElement;
use App\Models\Niveau;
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
            'modules' => Module::query()->count(),
            'elements' => ModuleElement::query()->count(),
        ],
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/academic-catalog', [AcademicCatalogController::class, 'index'])
        ->name('academic-catalog.index');
    Route::post('/academic-catalog', [AcademicCatalogController::class, 'store'])
        ->name('academic-catalog.store');
    Route::put('/academic-catalog/{type}/{id}', [AcademicCatalogController::class, 'update'])
        ->name('academic-catalog.update');
    Route::delete('/academic-catalog/{type}/{id}', [AcademicCatalogController::class, 'destroy'])
        ->name('academic-catalog.destroy');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
