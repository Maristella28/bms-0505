<?php

namespace App\Http\Controllers;

use App\Models\StaffGroup;
use App\Models\Staff;
use App\Traits\ChecksStaffPermissions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;

class StaffGroupController extends Controller
{
    use ChecksStaffPermissions;

    /**
     * Display a listing of staff groups.
     */
    public function index(Request $request)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            // Check if table exists first
            if (!Schema::hasTable('staff_groups')) {
                return response()->json(['groups' => []]);
            }

            $groups = StaffGroup::all();
            
            // Map groups to include staff_count in a safe way
            $groupsArray = $groups->map(function ($group) {
                try {
                    $staffCount = Staff::where('staff_group_id', $group->id)->count();
                } catch (\Exception $e) {
                    $staffCount = 0;
                }
                
                return [
                    'id' => $group->id,
                    'name' => $group->name,
                    'description' => $group->description,
                    'module_permissions' => $group->module_permissions ?? [],
                    'active' => $group->active ?? true,
                    'staff_count' => $staffCount,
                    'created_at' => $group->created_at,
                    'updated_at' => $group->updated_at,
                ];
            })->toArray();
            
            return response()->json(['groups' => $groupsArray]);
        } catch (\Exception $e) {
            Log::error('Error in StaffGroupController@index: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Failed to fetch staff groups',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created staff group.
     */
    public function store(Request $request)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            // Check if table exists
            if (!Schema::hasTable('staff_groups')) {
                return response()->json([
                    'message' => 'Staff groups table does not exist. Please run migrations.',
                    'error' => 'Table not found'
                ], 500);
            }

            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255', 'unique:staff_groups,name'],
                'description' => ['nullable', 'string'],
                'module_permissions' => ['nullable', 'array'], // Can be set later in permissions modal
                'active' => ['nullable', 'boolean'],
            ]);

            DB::beginTransaction();

            try {
                $group = StaffGroup::create([
                    'name' => $validated['name'],
                    'description' => $validated['description'] ?? null,
                    'module_permissions' => $validated['module_permissions'] ?? [],
                    'active' => $validated['active'] ?? true,
                ]);

                DB::commit();
            } catch (\Exception $e) {
                DB::rollBack();
                Log::error('Error creating staff group in database: ' . $e->getMessage());
                throw $e;
            }

            // Get staff count safely
            try {
                $staffCount = Staff::where('staff_group_id', $group->id)->count();
            } catch (\Exception $e) {
                $staffCount = 0;
            }
            
            $groupData = [
                'id' => $group->id,
                'name' => $group->name,
                'description' => $group->description,
                'module_permissions' => $group->module_permissions ?? [],
                'active' => $group->active ?? true,
                'staff_count' => $staffCount,
                'created_at' => $group->created_at,
                'updated_at' => $group->updated_at,
            ];

            return response()->json([
                'message' => 'Staff group created successfully',
                'group' => $groupData
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error in StaffGroupController@store: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Failed to create staff group',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified staff group.
     */
    public function show(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $group = StaffGroup::with('staff')->withCount('staff')->findOrFail($id);
            return response()->json(['group' => $group]);
        } catch (\Exception $e) {
            Log::error('Error in StaffGroupController@show: ' . $e->getMessage());
            return response()->json(['message' => 'Staff group not found'], 404);
        }
    }

    /**
     * Update the specified staff group.
     */
    public function update(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $group = StaffGroup::findOrFail($id);

            $validated = $request->validate([
                'name' => ['sometimes', 'required', 'string', 'max:255', 'unique:staff_groups,name,' . $id],
                'description' => ['nullable', 'string'],
                'module_permissions' => ['sometimes', 'required', 'array'],
                'active' => ['boolean'],
            ]);

            DB::beginTransaction();

            // Update group
            $group->update(array_filter($validated, function($key) {
                return in_array($key, ['name', 'description', 'module_permissions', 'active']);
            }, ARRAY_FILTER_USE_KEY));

            // If permissions were updated, update all staff in this group
            if (isset($validated['module_permissions'])) {
                $staffInGroup = Staff::where('staff_group_id', $id)->get();
                foreach ($staffInGroup as $staff) {
                    // Update individual staff permissions to match group permissions
                    $staff->update(['module_permissions' => $validated['module_permissions']]);
                }
            }

            DB::commit();

            return response()->json([
                'message' => 'Staff group updated successfully',
                'group' => $group->fresh()->loadCount('staff')
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error in StaffGroupController@update: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to update staff group'], 500);
        }
    }

    /**
     * Remove the specified staff group.
     */
    public function destroy(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $group = StaffGroup::findOrFail($id);
            
            // Check if group has staff members
            if ($group->staff()->count() > 0) {
                return response()->json([
                    'message' => 'Cannot delete group with assigned staff members. Please remove staff from group first.'
                ], 422);
            }

            DB::beginTransaction();
            $group->delete();
            DB::commit();

            return response()->json(['message' => 'Staff group deleted successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error in StaffGroupController@destroy: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to delete staff group'], 500);
        }
    }

    /**
     * Assign staff to a group.
     */
    public function assignStaff(Request $request, $groupId)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $validated = $request->validate([
                'staff_ids' => ['required', 'array'],
                'staff_ids.*' => ['required', 'exists:staff,id'],
            ]);

            $group = StaffGroup::findOrFail($groupId);

            DB::beginTransaction();

            // Assign staff to group and update their permissions to match group
            foreach ($validated['staff_ids'] as $staffId) {
                $staff = Staff::findOrFail($staffId);
                $staff->update([
                    'staff_group_id' => $groupId,
                    'module_permissions' => $group->module_permissions, // Sync permissions with group
                ]);
            }

            DB::commit();

            return response()->json([
                'message' => 'Staff assigned to group successfully',
                'group' => $group->fresh()->load('staff')->loadCount('staff')
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error in StaffGroupController@assignStaff: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to assign staff to group'], 500);
        }
    }

    /**
     * Remove staff from a group.
     */
    public function removeStaff(Request $request, $groupId, $staffId)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::where('id', $staffId)
                ->where('staff_group_id', $groupId)
                ->firstOrFail();

            DB::beginTransaction();
            $staff->update(['staff_group_id' => null]);
            // Note: We keep their current permissions, they just won't sync with group anymore
            DB::commit();

            return response()->json(['message' => 'Staff removed from group successfully']);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error in StaffGroupController@removeStaff: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to remove staff from group'], 500);
        }
    }
}
