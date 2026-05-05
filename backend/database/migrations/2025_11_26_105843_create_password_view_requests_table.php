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
        if (!Schema::hasTable('password_view_requests')) {
            Schema::create('password_view_requests', function (Blueprint $table) {
                $table->id();
                $table->enum('account_type', ['staff', 'resident', 'admin'])->default('staff');
                $table->unsignedBigInteger('account_id')->nullable(); // ID of staff, resident, or user (for admin)
                $table->foreignId('requested_by')->constrained('users')->onDelete('cascade'); // Admin who requested
                $table->enum('status', ['pending', 'approved', 'denied'])->default('pending');
                $table->text('reason')->nullable(); // Optional reason for request
                $table->timestamp('requested_at')->useCurrent();
                $table->timestamp('responded_at')->nullable();
                $table->text('account_response')->nullable(); // Account holder's response/notes
                $table->string('token')->unique(); // Unique token for email approval/denial links
                $table->timestamps();
                
                // Index for faster lookups (using shorter names)
                $table->index(['account_type', 'account_id', 'status'], 'pvr_account_status_idx');
                $table->index(['account_type', 'account_id', 'requested_by'], 'pvr_account_requested_idx');
                $table->index('token');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('password_view_requests');
    }
};
