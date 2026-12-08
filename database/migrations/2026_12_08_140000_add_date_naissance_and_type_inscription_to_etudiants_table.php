<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('Etudiants', function (Blueprint $table) {
            $table->date('date_naissance')->nullable()->after('prenom');
            $table->string('type_inscription', 100)->nullable()->after('date_naissance');
        });
    }

    public function down(): void
    {
        Schema::table('Etudiants', function (Blueprint $table) {
            $table->dropColumn(['date_naissance', 'type_inscription']);
        });
    }
};
