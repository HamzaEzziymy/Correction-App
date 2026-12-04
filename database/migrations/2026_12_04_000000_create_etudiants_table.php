<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('Etudiants', function (Blueprint $table) {
            $table->id('id_etudiant');
            
            // Foreign key to Modules table
            $table->foreignId('id_module')
                  ->nullable()
                  ->constrained('Modules', 'id_module')
                  ->nullOnDelete();
            
            // Core student fields
            $table->string('CNE', 50)->nullable()->comment('Code National de l\'Étudiant');
            $table->string('nom', 100);
            $table->string('prenom', 100);
            $table->string('code_grille', 50)->nullable();
            $table->string('code_anonymat', 50)->nullable()->unique();
            $table->decimal('note', 5, 2)->nullable()->comment('Note obtenue');
            $table->decimal('note_max', 5, 2)->nullable()->comment('Note sur N');
            
            // JSON field for dynamic custom fields added by users
            $table->json('custom_fields')->nullable()->comment('Dynamic fields added by users');
            
            $table->timestamps();
            
            // Indexes for better query performance
            $table->index('CNE');
            $table->index('code_anonymat');
            $table->index(['id_module', 'CNE']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('Etudiants');
    }
};
