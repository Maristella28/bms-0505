<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Resident;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class ResidencyStatusController extends Controller
{
    /**
     * Update the residency status of a user.
     */
    public function updateStatus(Request $request, $userId)
    {
        try {
            $admin = Auth::user();
            
            if (!$admin || $admin->role !== 'admin') {
                return response()->json(['message' => 'Unauthorized. Only admins can update residency status.'], 403);
            }

            $request->validate([
                'residency_status' => 'required|in:active,deceased,relocated,for_review',
                'status_notes' => 'nullable|string|max:500',
            ]);

            $user = User::findOrFail($userId);
            $oldData = [
                'residency_status' => $user->residency_status,
                'status_notes' => $user->status_notes,
            ];

            // Update user record
            $user->updateResidencyStatus(
                $request->input('residency_status'),
                $request->input('status_notes'),
                $admin->id
            );

            // Side effect: If status is set to active, also approve residency verification
            if ($request->input('residency_status') === 'active') {
                $resident = Resident::where('user_id', $user->id)
                    ->orderByRaw("CASE WHEN verification_status = 'approved' THEN 0 ELSE 1 END")
                    ->orderByDesc('updated_at')
                    ->first();

                if ($resident && $resident->verification_status !== 'approved') {
                    $resident->verification_status = 'approved';
                    $resident->save();
                    
                    if ($resident->profile) {
                        $resident->profile->verification_status = 'approved';
                        $resident->profile->save();
                    }
                }
            }

            // Log activity
            try {
                if (class_exists(ActivityLogService::class)) {
                    ActivityLogService::logUpdated($user, $oldData, $request);
                }
            } catch (\Exception $logEx) {
                Log::warning('Failed to log residency status update: ' . $logEx->getMessage());
            }

            return response()->json([
                'success' => true,
                'message' => 'Residency status updated successfully',
                'user' => $user
            ]);
        } catch (\Exception $e) {
            Log::error('Error updating residency status: ' . $e->getMessage(), [
                'user_id' => $userId,
                'stack' => $e->getTraceAsString()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to update residency status: ' . $e->getMessage()
            ], 500);
        }
    }
}
