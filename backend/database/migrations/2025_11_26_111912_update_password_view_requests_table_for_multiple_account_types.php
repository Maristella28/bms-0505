<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('password_view_requests', function (Blueprint $table) {
            // Add new columns if they don't exist
            if (!Schema::hasColumn('password_view_requests', 'account_type')) {
                $table->enum('account_type', ['staff', 'resident', 'admin'])->default('staff')->after('id');
            }
            if (!Schema::hasColumn('password_view_requests', 'account_id')) {
                $table->unsignedBigInteger('account_id')->nullable()->after('account_type');
            }
            
            // Rename staff_response to account_response
            if (Schema::hasColumn('password_view_requests', 'staff_response') && !Schema::hasColumn('password_view_requests', 'account_response')) {
                $table->renameColumn('staff_response', 'account_response');
            }
        });

        // Migrate existing data: copy staff_id to account_id and set account_type
        if (Schema::hasColumn('password_view_requests', 'staff_id')) {
            DB::statement('UPDATE password_view_requests SET account_id = staff_id, account_type = "staff" WHERE staff_id IS NOT NULL AND (account_id IS NULL OR account_type IS NULL)');
        }

        Schema::table('password_view_requests', function (Blueprint $table) {
            // Drop old staff_id column and foreign key if it exists
            if (Schema::hasColumn('password_view_requests', 'staff_id')) {
                // Try to drop foreign key if it exists
                try {
                    $table->dropForeign(['staff_id']);
                } catch (\Exception $e) {
                    // Foreign key might not exist, continue
                }
                $table->dropColumn('staff_id');
            }

            // Drop old indexes if they exist
            $indexes = DB::select("SHOW INDEXES FROM password_view_requests WHERE Key_name LIKE '%staff_id%'");
            foreach ($indexes as $index) {
                try {
                    $table->dropIndex($index->Key_name);
                } catch (\Exception $e) {
                    // Index might not exist, continue
                }
            }
            
            // Add new indexes with shorter names (only if they don't exist)
            $existingIndexes = DB::select("SHOW INDEXES FROM password_view_requests");
            $indexNames = array_column($existingIndexes, 'Key_name');
            
            if (!in_array('pvr_account_status_idx', $indexNames)) {
                try {
                    $table->index(['account_type', 'account_id', 'status'], 'pvr_account_status_idx');
                } catch (\Exception $e) {
                    // Index might already exist, ignore
                }
            }
            
            if (!in_array('pvr_account_requested_idx', $indexNames)) {
                try {
                    $table->index(['account_type', 'account_id', 'requested_by'], 'pvr_account_requested_idx');
                } catch (\Exception $e) {
                    // Index might already exist, ignore
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('password_view_requests', function (Blueprint $table) {
            // Add back staff_id column
            $table->foreignId('staff_id')->nullable()->after('id');
            
            // Rename account_response back to staff_response
            if (Schema::hasColumn('password_view_requests', 'account_response')) {
                $table->renameColumn('account_response', 'staff_response');
            }
        });

        // Migrate data back
        DB::statement('UPDATE password_view_requests SET staff_id = account_id WHERE account_type = "staff" AND account_id IS NOT NULL');

        Schema::table('password_view_requests', function (Blueprint $table) {
            // Drop new columns
            $table->dropColumn(['account_type', 'account_id']);
            
            // Drop new indexes
            $table->dropIndex('pvr_account_status_idx');
            $table->dropIndex('pvr_account_requested_idx');
            
            // Add back old index
            $table->index(['staff_id', 'status']);
            
            // Add foreign key constraint
            $table->foreign('staff_id')->references('id')->on('staff')->onDelete('cascade');
        });
    }
};
