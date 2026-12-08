<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('Filieres', function (Blueprint $table) {
            // Drop the unique constraint first
            $table->dropUnique('filieres_code_filiere_unique');
        });

        Schema::table('Filieres', function (Blueprint $table) {
            // Change column type to varchar
            $table->string('code_filiere', 20)->nullable()->change();
        });

        Schema::table('Filieres', function (Blueprint $table) {
            // Re-add the unique constraint
            $table->unique('code_filiere');
        });
    }

    public function down(): void
    {
        Schema::table('Filieres', function (Blueprint $table) {
            // Drop the unique constraint first
            $table->dropUnique('filieres_code_filiere_unique');
        });

        Schema::table('Filieres', function (Blueprint $table) {
            // Change back to integer
            $table->integer('code_filiere')->nullable()->change();
        });

        Schema::table('Filieres', function (Blueprint $table) {
            // Re-add the unique constraint
            $table->unique('code_filiere');
        });
    }
};
