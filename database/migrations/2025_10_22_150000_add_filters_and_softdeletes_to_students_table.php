<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (!Schema::hasColumn('students', 'school_year')) {
                $table->string('school_year')->nullable()->index();
            }
            if (!Schema::hasColumn('students', 'semester')) {
                $table->unsignedTinyInteger('semester')->nullable()->index(); // 1 or 2
            }
            if (!Schema::hasColumn('students', 'department')) {
                $table->string('department')->nullable()->index();
            }
            if (!Schema::hasColumn('students', 'address')) {
                $table->string('address')->nullable();
            }
            if (!Schema::hasColumn('students', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            if (Schema::hasColumn('students', 'school_year')) {
                $table->dropColumn('school_year');
            }
            if (Schema::hasColumn('students', 'semester')) {
                $table->dropColumn('semester');
            }
            if (Schema::hasColumn('students', 'department')) {
                $table->dropColumn('department');
            }
            if (Schema::hasColumn('students', 'address')) {
                $table->dropColumn('address');
            }
            if (Schema::hasColumn('students', 'deleted_at')) {
                $table->dropSoftDeletes();
            }
        });
    }
};
