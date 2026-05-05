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
        Schema::create('staff_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->json('module_permissions')->nullable(); // Shared permissions for all staff in this group
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        // Add staff_group_id to staff table
        Schema::table('staff', function (Blueprint $table) {
            if (!Schema::hasColumn('staff', 'staff_group_id')) {
                $table->foreignId('staff_group_id')->nullable()->after('user_id')->constrained('staff_groups')->onDelete('set null');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            if (Schema::hasColumn('staff', 'staff_group_id')) {
                $table->dropForeign(['staff_group_id']);
                $table->dropColumn('staff_group_id');
            }
        });

        Schema::dropIfExists('staff_groups');
    }
};
