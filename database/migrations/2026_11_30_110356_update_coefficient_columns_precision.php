<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('Modules', function (Blueprint $table) {
            // Augmenter la précision : DECIMAL(6,2) permet jusqu'à 9999.99
            $table->decimal('coefficient_module', 6, 2)->change();
        });

        Schema::table('Elements_Module', function (Blueprint $table) {
            // Augmenter la précision : DECIMAL(6,2) permet jusqu'à 9999.99
            $table->decimal('coefficient_element', 6, 2)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('Modules', function (Blueprint $table) {
            // Revenir à l'ancienne précision
            $table->decimal('coefficient_module', 4, 2)->change();
        });

        Schema::table('Elements_Module', function (Blueprint $table) {
            // Revenir à l'ancienne précision
            $table->decimal('coefficient_element', 4, 2)->change();
        });
    }
};
