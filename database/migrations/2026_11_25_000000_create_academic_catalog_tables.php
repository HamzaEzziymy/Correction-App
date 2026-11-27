<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('Filieres', function (Blueprint $table) {
            $table->id('id_filiere');
            $table->unsignedBigInteger('id_annee')->nullable();
            $table->string('nom_filiere', 100);
            $table->integer('code_filiere')->unique();
            $table->timestamps();
        });

        Schema::create('Niveaux', function (Blueprint $table) {
            $table->id('id_niveau');
            $table->string('code_niveau', 20);
            $table->string('nom_niveau', 100);
            $table->foreignId('id_filiere')->nullable()->constrained('Filieres', 'id_filiere')->cascadeOnDelete();
            $table->integer('semestre'); // L1=1, L2=2, etc.
            $table->integer('credits_requis');
            $table->timestamps();
        });

        Schema::create('Semestres', function (Blueprint $table) {
            $table->id('id_semestre');
            $table->string('code_semestre', 20); // e.g. S1, S2, S3
            $table->string('nom_semestre', 100);
            $table->foreignId('id_niveau')->nullable()->constrained('Niveaux', 'id_niveau')->cascadeOnDelete();
            $table->integer('credits_requis')->nullable();
            $table->timestamps();
        });

        Schema::create('Modules', function (Blueprint $table) {
            $table->id('id_module');
            $table->string('code_module', 20)->unique();
            $table->string('nom_module', 100);
            $table->string('abreviation_module', 100);
            $table->string('nature', 100); // MJ, CM
            $table->foreignId('id_niveau')->nullable()->constrained('Niveaux', 'id_niveau')->nullOnDelete();
            $table->foreignId('id_semestre')->constrained('Semestres', 'id_semestre')->cascadeOnDelete();
            $table->integer('quadrimestre'); // 1 ou 2
            $table->decimal('seuil_validation', 4, 2)->default(10.00);
            $table->decimal('coefficient_module', 4, 2);
            $table->integer('credits_requis')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('Elements_Module', function (Blueprint $table) {
            $table->id('id_element');
            $table->foreignId('id_module')->constrained('Modules', 'id_module')->cascadeOnDelete();
            $table->string('type_element', 50)->nullable(); // 'TP', 'TD', 'COURS', 'STAGE'
            $table->string('nom_element', 100);
            $table->decimal('coefficient_element', 4, 2);
            $table->decimal('seuil_validation', 4, 2)->default(10.00);
            $table->boolean('est_obligatoire')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('Elements_Module');
        Schema::dropIfExists('Modules');
        Schema::dropIfExists('Semestres');
        Schema::dropIfExists('Niveaux');
        Schema::dropIfExists('Filieres');
    }
};
