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
        Schema::table('profiles', function (Blueprint $table) {
            $table->string('headline')->nullable()->after('name');
            $table->string('specialty')->nullable()->after('headline');
            $table->unsignedTinyInteger('experience_years')->nullable()->after('specialty');
            $table->text('bio')->nullable()->after('experience_years');
            $table->string('portfolio_url')->nullable()->after('bio');
            $table->string('whatsapp')->nullable()->after('portfolio_url');
            $table->string('business_name')->nullable()->after('whatsapp');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('profiles', function (Blueprint $table) {
            $table->dropColumn([
                'headline',
                'specialty',
                'experience_years',
                'bio',
                'portfolio_url',
                'whatsapp',
                'business_name',
            ]);
        });
    }
};
