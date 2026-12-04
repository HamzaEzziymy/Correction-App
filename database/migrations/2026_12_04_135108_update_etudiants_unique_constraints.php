<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Changes unique constraint strategy:
     * - Remove unique constraint on code_anonymat alone
     * - Add unique constraint on (id_module + code_anonymat) combination
     * 
     * This allows a student to appear multiple times (for different modules),
     * but only once per module.
     */
    public function up(): void
    {
        Schema::table('Etudiants', function (Blueprint $table) {
            // Drop the existing unique constraint on code_anonymat
            $table->dropUnique(['code_anonymat']);
            
            // Add unique constraint on the combination of id_module + code_anonymat
            // This allows same code_anonymat in different modules, but not in the same module
            $table->unique(['id_module', 'code_anonymat'], 'etudiants_module_anonymat_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('Etudiants', function (Blueprint $table) {
            // Drop the composite unique constraint
            $table->dropUnique('etudiants_module_anonymat_unique');
            
            // Restore the original unique constraint on code_anonymat
            $table->unique('code_anonymat');
        });
    }
};
