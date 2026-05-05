<?php

namespace App\Http\Controllers;

use App\Models\Staff;
use App\Models\StaffProfile;
use App\Models\User;
use App\Models\PasswordViewRequest;
use App\Mail\VerificationCodeMail;
use App\Mail\PasswordViewRequestMail;
use App\Mail\PasswordViewResponseMail;
use App\Services\ActivityLogService;
use App\Traits\ChecksStaffPermissions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Illuminate\Database\QueryException;
use Illuminate\Support\Str;

class StaffController extends Controller
{
    use ChecksStaffPermissions;
    /**
     * Display a listing of staff members.
     */
    public function index(Request $request)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::with('group')->where('active', true)->get();
            return response()->json(['staff' => $staff]);
        } catch (QueryException $e) {
            Log::error('Database error in StaffController@index: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to fetch staff list'], 500);
        } catch (\Exception $e) {
            Log::error('Error in StaffController@index: ' . $e->getMessage());
            return response()->json(['message' => 'An unexpected error occurred'], 500);
        }
    }

    /**
     * Display a listing of deactivated staff members.
     */
    public function deactivated(Request $request)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::with('group')->where('active', false)->get();
            return response()->json(['staff' => $staff]);
        } catch (QueryException $e) {
            Log::error('Database error in StaffController@deactivated: ' . $e->getMessage());
            return response()->json(['message' => 'Failed to fetch deactivated staff list'], 500);
        } catch (\Exception $e) {
            Log::error('Error in StaffController@deactivated: ' . $e->getMessage());
            return response()->json(['message' => 'An unexpected error occurred'], 500);
        }
    }

    /**
     * Store a newly created staff member.
     */
    public function store(Request $request)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            DB::beginTransaction();
            
            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'email' => [
                    'required', 
                    'string', 
                    'email', 
                    'max:255',
                    'unique:users,email',
                    // Allow email reuse if the staff account is deactivated
                    function ($attribute, $value, $fail) {
                        $existingStaff = Staff::where('email', $value)
                            ->where('active', true) // Only check active staff accounts
                            ->first();
                        if ($existingStaff) {
                            $fail('The email has already been taken by an active staff account.');
                        }
                    }
                ],
                'password' => ['required', Password::defaults()],
                'modulePermissions' => ['required', 'array'],
                'modulePermissions.*' => ['nullable'], // Allow any value (boolean, string, object, etc.)
                'department' => ['required', 'string', 'max:255'],
                'contactNumber' => ['required', 'string', 'max:255'],
                'position' => ['required', 'string', 'max:255'],
                'birthdate' => ['required', 'date'],
                'gender' => ['required', 'string'],
                'civilStatus' => ['required', 'string'],
                'address' => ['nullable', 'string'],
                'selectedResident' => ['nullable']
            ]);


            // Generate 6-digit verification code
            $verificationCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            
            // Create user account first with verification code
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'role' => 'staff',
                'residency_status' => 'active',
                'verification_code' => $verificationCode,
                'verification_code_expires_at' => now()->addMinutes(5),
                'privacy_policy_accepted' => true,
                'privacy_policy_accepted_at' => now(),
            ]);

            // Send verification code email (same as registration flow)
            try {
                Log::info('Attempting to send staff verification email', [
                    'user_id' => $user->id,
                    'email' => $user->email,
                    'verification_code' => $verificationCode,
                    'expires_at' => $user->verification_code_expires_at,
                    'mail_from_address' => config('mail.from.address'),
                    'mail_from_name' => config('mail.from.name')
                ]);
                
                // Create the mail instance - VerificationCodeMail handles from address internally
                $mail = new VerificationCodeMail($user, $verificationCode);
                
                // Send the email
                Mail::to($user->email)->send($mail);
                
                Log::info('Staff verification email sent successfully', [
                    'user_id' => $user->id,
                    'email' => $user->email,
                    'verification_code' => $verificationCode,
                    'expires_at' => $user->verification_code_expires_at
                ]);
            } catch (\Exception $mailError) {
                Log::error('Failed to send staff verification email', [
                    'error' => $mailError->getMessage(),
                    'error_trace' => $mailError->getTraceAsString(),
                    'user_id' => $user->id,
                    'email' => $user->email,
                    'verification_code' => $verificationCode,
                    'mail_config' => [
                        'from_address' => config('mail.from.address'),
                        'from_name' => config('mail.from.name'),
                        'mailer' => config('mail.default'),
                        'host' => config('mail.mailers.smtp.host'),
                        'port' => config('mail.mailers.smtp.port'),
                        'username' => config('mail.mailers.smtp.username') ? '***' : null
                    ]
                ]);
                
                // Log the code for testing purposes
                Log::info('Staff verification code for testing: ' . $verificationCode);
                
                // Don't fail staff creation if email fails, just log it
                // The user can still verify using the code from logs
            }

            // Then create staff record
            // Transform the validated data to match database column names
            $staffData = [
                'user_id' => $user->id,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'plain_password' => $validated['password'], // Store plain password for viewing
                'department' => $validated['department'],
                'position' => $validated['position'],
                'contact_number' => $validated['contactNumber'],
                'birthdate' => $validated['birthdate'],
                'gender' => $validated['gender'],
                'civil_status' => $validated['civilStatus'],
                'address' => $validated['address'],
                'resident_id' => $validated['selectedResident'] ?: null, // Handle empty string
                'active' => true,
                'module_permissions' => $request->modulePermissions
            ];

            // Create staff record with properly formatted data
            $staff = Staff::create($staffData);
            
            // Log staff creation
            $user = Auth::user();
            if ($user) {
                ActivityLogService::logCreated($staff, $request);
            }

            DB::commit();

        return response()->json([
            'message' => 'Staff account created successfully. Please check your email for the verification code.',
            'staff' => $staff,
            'user_id' => $user->id,
            'email' => $user->email,
            'requires_verification' => true,
        ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation error creating staff account', [
                'errors' => $e->validator->errors()->toArray(),
                'request_data' => $request->except(['password']) // Don't log password
            ]);
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->validator->errors()
            ], 422);
        } catch (QueryException $e) {
            DB::rollBack();
            Log::error('Database error creating staff account: ' . $e->getMessage());
            
            // Check for duplicate email
            if ($e->getCode() === '23000') { // Integrity constraint violation
                return response()->json([
                    'message' => 'Email address is already in use',
                    'error' => 'duplicate_email'
                ], 422);
            }
            
            return response()->json([
                'message' => 'Database error while creating staff account',
                'error' => 'database_error'
            ], 500);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error creating staff account: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to create staff account',
                'error' => 'server_error'
            ], 500);
        }
    }

    /**
     * Display the specified staff member.
     */
    public function show(Request $request, Staff $staff)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        return response()->json($staff);
    }

    /**
     * Get staff credentials (email and password if available).
     */
    public function getCredentials(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::findOrFail($id);
            $user = User::find($staff->user_id);

            if (!$user) {
                return response()->json([
                    'message' => 'User account not found for this staff member',
                    'email' => $staff->email,
                    'password' => null
                ], 404);
            }

            // Get email
            $email = $user->email ?? $staff->email;

            // Check if there's an approved permission request
            $admin = Auth::user();
            $approvedRequest = PasswordViewRequest::where('account_type', 'staff')
                ->where('account_id', $staff->id)
                ->where('requested_by', $admin->id)
                ->where('status', 'approved')
                ->latest()
                ->first();

            if (!$approvedRequest) {
                // Check if there's a pending request
                $pendingRequest = PasswordViewRequest::where('account_type', 'staff')
                    ->where('account_id', $staff->id)
                    ->where('requested_by', $admin->id)
                    ->where('status', 'pending')
                    ->latest()
                    ->first();

                // Return 200 (not 403) since this is expected behavior, not an error
                return response()->json([
                    'email' => $email,
                    'password' => null,
                    'password_encrypted' => true,
                    'requires_permission' => true,
                    'has_pending_request' => $pendingRequest !== null,
                    'request_id' => $pendingRequest ? $pendingRequest->id : null,
                    'message' => $pendingRequest 
                        ? 'Permission request is pending staff approval. Please wait for the staff member to respond.' 
                        : 'Permission is required to view this password. Please request permission first.'
                ], 200);
            }

            // Get plain password from staff table
            $password = $staff->plain_password;

            return response()->json([
                'email' => $email,
                'password' => $password,
                'password_encrypted' => $password === null, // Indicates if password is encrypted/hashed
                'message' => $password === null 
                    ? 'Password is encrypted and cannot be displayed. Use password reset to set a new password.' 
                    : 'Credentials retrieved successfully'
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            Log::error('Staff not found in getCredentials: ' . $e->getMessage());
            return response()->json([
                'message' => 'Staff member not found',
                'email' => null,
                'password' => null
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error fetching staff credentials: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch staff credentials',
                'email' => null,
                'password' => null
            ], 500);
        }
    }

    /**
     * Request permission to view staff password.
     */
    public function requestPasswordView(Request $request, $id)
    {
        // Check if user has staff management permission
        // Note: Admin users have full access, so this check will pass for admins
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            Log::warning('Permission check failed for requestPasswordView', [
                'user_id' => Auth::id(),
                'user_role' => Auth::user()?->role,
                'staff_id' => $id
            ]);
            return $permissionCheck;
        }

        try {
            $validated = $request->validate([
                'reason' => 'nullable|string|max:500',
            ]);

            $staff = Staff::findOrFail($id);
            $user = User::find($staff->user_id);
            $admin = Auth::user();

            if (!$user) {
                return response()->json([
                    'message' => 'User account not found for this staff member'
                ], 404);
            }

            // Check if there's already a pending request
            $existingRequest = PasswordViewRequest::where('account_type', 'staff')
                ->where('account_id', $staff->id)
                ->where('requested_by', $admin->id)
                ->where('status', 'pending')
                ->first();

            if ($existingRequest) {
                return response()->json([
                    'message' => 'A pending request already exists for this staff member',
                    'request_id' => $existingRequest->id
                ], 400);
            }

            // Check if there's already an approved request (still valid)
            $approvedRequest = PasswordViewRequest::where('account_type', 'staff')
                ->where('account_id', $staff->id)
                ->where('requested_by', $admin->id)
                ->where('status', 'approved')
                ->latest()
                ->first();

            if ($approvedRequest) {
                return response()->json([
                    'message' => 'You already have approved permission to view this password',
                    'request_id' => $approvedRequest->id,
                    'approved' => true
                ], 200);
            }

            // Create new request
            $token = Str::random(64);
            $passwordRequest = PasswordViewRequest::create([
                'account_type' => 'staff',
                'account_id' => $staff->id,
                'requested_by' => $admin->id,
                'status' => 'pending',
                'reason' => $validated['reason'] ?? null,
                'requested_at' => now(),
                'token' => $token,
            ]);

            // Generate approval/denial URLs (generic route that works for all account types)
            $baseUrl = rtrim(env('APP_URL', 'http://localhost:8000'), '/');
            $approveUrl = $baseUrl . '/api/password-view/approve/' . $token;
            $denyUrl = $baseUrl . '/api/password-view/deny/' . $token;

            // Send email to admin (who requested the permission)
            $adminEmail = $admin->email;
            
            if (empty($adminEmail)) {
                Log::warning('Cannot send password view request email: no admin email', [
                    'staff_id' => $staff->id,
                    'admin_id' => $admin->id,
                    'request_id' => $passwordRequest->id
                ]);
            } else {
                try {
                    // Create a compatible object for email template (staff member info)
                    $emailAccount = (object)[
                        'name' => $staff->name,
                        'email' => $user->email ?? $staff->email
                    ];
                    
                    Log::info('Attempting to send password view request email to admin', [
                        'staff_id' => $staff->id,
                        'staff_name' => $staff->name,
                        'admin_email' => $adminEmail,
                        'requested_by' => $admin->id,
                        'request_id' => $passwordRequest->id,
                        'approve_url' => $approveUrl,
                        'deny_url' => $denyUrl
                    ]);
                    
                    Mail::to($adminEmail)->send(new PasswordViewRequestMail(
                        $emailAccount,
                        $admin,
                        $passwordRequest,
                        $approveUrl,
                        $denyUrl
                    ));

                    Log::info('Password view request email sent successfully to admin', [
                        'staff_id' => $staff->id,
                        'admin_email' => $adminEmail,
                        'requested_by' => $admin->id,
                        'request_id' => $passwordRequest->id
                    ]);
                } catch (\Exception $e) {
                    Log::error('Failed to send password view request email to admin', [
                        'error' => $e->getMessage(),
                        'error_trace' => $e->getTraceAsString(),
                        'staff_id' => $staff->id,
                        'admin_email' => $adminEmail,
                        'request_id' => $passwordRequest->id
                    ]);
                    // Continue even if email fails - request is still created
                }
            }

            return response()->json([
                'message' => 'Permission request sent successfully. The staff member will be notified via email.',
                'request_id' => $passwordRequest->id,
                'status' => 'pending'
            ], 201);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Staff member not found'
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error creating password view request: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Failed to create permission request',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Approve password view request via token (from email link).
     */
    public function approvePasswordView($token)
    {
        try {
            $passwordRequest = PasswordViewRequest::where('token', $token)
                ->where('status', 'pending')
                ->firstOrFail();

            $passwordRequest->update([
                'status' => 'approved',
                'responded_at' => now(),
            ]);

            $accountHolder = $passwordRequest->accountHolder;
            $admin = $passwordRequest->requestedBy;
            
            // Get the appropriate model based on account type
            $staff = null;
            $user = null;
            if ($passwordRequest->account_type === 'staff') {
                $staff = $passwordRequest->staff;
                $user = User::find($staff->user_id);
            } elseif ($passwordRequest->account_type === 'resident') {
                $resident = $passwordRequest->resident;
                $user = $resident->user;
                $staff = null; // For email template compatibility
            } else {
                $user = $passwordRequest->user;
                $staff = null;
            }

            // Send notification email to admin
            try {
                if ($user && $user->email) {
                    // Create a temporary object for email template compatibility
                    $emailStaff = $staff ?: (object)['name' => $user->name, 'email' => $user->email];
                    Mail::to($admin->email)->send(new PasswordViewResponseMail(
                        $emailStaff,
                        $admin,
                        'approved',
                        null
                    ));
                }
            } catch (\Exception $e) {
                Log::error('Failed to send approval notification email', [
                    'error' => $e->getMessage()
                ]);
            }

            return response()->json([
                'message' => 'Permission request approved successfully. The administrator has been notified.',
                'status' => 'approved'
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Request not found or already processed'
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error approving password view request: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to approve request'
            ], 500);
        }
    }

    /**
     * Deny password view request via token (from email link).
     */
    public function denyPasswordView(Request $request, $token)
    {
        try {
            $validated = $request->validate([
                'response' => 'nullable|string|max:500',
            ]);

            $passwordRequest = PasswordViewRequest::where('token', $token)
                ->where('status', 'pending')
                ->firstOrFail();

            $passwordRequest->update([
                'status' => 'denied',
                'responded_at' => now(),
                'account_response' => $validated['response'] ?? null,
            ]);

            $accountHolder = $passwordRequest->accountHolder;
            $admin = $passwordRequest->requestedBy;
            
            // Get the appropriate model based on account type
            $staff = null;
            $user = null;
            if ($passwordRequest->account_type === 'staff') {
                $staff = $passwordRequest->staff;
                $user = User::find($staff->user_id);
            } elseif ($passwordRequest->account_type === 'resident') {
                $resident = $passwordRequest->resident;
                $user = $resident->user;
                $staff = null;
            } else {
                $user = $passwordRequest->user;
                $staff = null;
            }

            // Send notification email to admin
            try {
                if ($user && $user->email) {
                    // Create a temporary object for email template compatibility
                    $emailStaff = $staff ?: (object)['name' => $user->name, 'email' => $user->email];
                    Mail::to($admin->email)->send(new PasswordViewResponseMail(
                        $emailStaff,
                        $admin,
                        'denied',
                        $validated['response'] ?? null
                    ));
                }
            } catch (\Exception $e) {
                Log::error('Failed to send denial notification email', [
                    'error' => $e->getMessage()
                ]);
            }

            return response()->json([
                'message' => 'Permission request denied. The administrator has been notified.',
                'status' => 'denied'
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'message' => 'Request not found or already processed'
            ], 404);
        } catch (\Exception $e) {
            Log::error('Error denying password view request: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to deny request'
            ], 500);
        }
    }

    /**
     * Check password view request status.
     */
    public function checkPasswordViewStatus(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::findOrFail($id);
            $admin = Auth::user();

            $passwordRequest = PasswordViewRequest::where('account_type', 'staff')
                ->where('account_id', $staff->id)
                ->where('requested_by', $admin->id)
                ->latest()
                ->first();

            if (!$passwordRequest) {
                return response()->json([
                    'has_request' => false,
                    'status' => null
                ], 200);
            }

            return response()->json([
                'has_request' => true,
                'request_id' => $passwordRequest->id,
                'status' => $passwordRequest->status,
                'requested_at' => $passwordRequest->requested_at,
                'responded_at' => $passwordRequest->responded_at,
                'reason' => $passwordRequest->reason,
                'account_response' => $passwordRequest->account_response,
            ], 200);

        } catch (\Exception $e) {
            Log::error('Error checking password view status: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to check request status'
            ], 500);
        }
    }

    /**
     * Update the specified staff member.
     */
    public function update(Request $request, Staff $staff)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'string', 'email', 'max:255', 'unique:staff,email,' . $staff->id],
            'department' => ['sometimes', 'string', 'max:255'],
            'contact_number' => ['sometimes', 'string', 'max:255'],
            'role' => ['sometimes', 'string', 'in:staff,admin']
        ]);

        $oldValues = $staff->getOriginal();
        $staff->update($validated);
        
        // Log staff update
        $user = Auth::user();
        if ($user) {
            ActivityLogService::logUpdated($staff, $oldValues, $request);
        }

        return response()->json([
            'message' => 'Staff account updated successfully',
            'staff' => $staff
        ]);
    }

    /**
     * Deactivate the specified staff member.
     */
    public function deactivate(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::findOrFail($id);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Staff member not found'], 404);
        }

        $staff->update(['active' => false]);
        
        // Also revoke all tokens for the associated user to force logout
        if ($staff->user_id) {
            $user = User::find($staff->user_id);
            if ($user) {
                $user->tokens()->delete();
                Log::info('Revoked all tokens for deactivated staff user', [
                    'user_id' => $user->id,
                    'staff_id' => $staff->id,
                    'email' => $user->email
                ]);
            }
        }

        return response()->json([
            'message' => 'Staff account deactivated successfully. The user has been logged out.',
            'staff' => $staff
        ]);
    }

    /**
     * Reactivate the specified staff member.
     */
    public function reactivate(Request $request, $id)
    {
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            return $permissionCheck;
        }

        try {
            $staff = Staff::findOrFail($id);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['message' => 'Staff member not found'], 404);
        }

        $staff->update(['active' => true]);

        return response()->json([
            'message' => 'Staff account reactivated successfully',
            'staff' => $staff
        ]);
    }

    /**
     * Update module permissions for a staff member.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateModulePermissions(Request $request, $id)
    {
        Log::info('=== updateModulePermissions CALLED ===', [
            'staff_id' => $id,
            'request_data' => $request->all(),
            'module_permissions_received' => $request->module_permissions,
            'user_id' => $request->user()?->id,
            'user_role' => $request->user()?->role
        ]);
        
        // Check if user has staff management permission
        $permissionCheck = $this->checkModulePermission($request, 'staffManagement', 'staff management');
        if ($permissionCheck) {
            Log::warning('Permission check failed', ['response' => $permissionCheck]);
            return $permissionCheck;
        }

        try {
            // Find the staff member BEFORE starting transaction
            $staff = Staff::findOrFail($id);
            
            DB::beginTransaction();
            
            // Validate the request data
            // Note: module_permissions.* can be nested (e.g., residentsRecords_main_records_edit)
            // So we validate that all values are booleans, regardless of nesting level
            $validated = $request->validate([
                'module_permissions' => ['required', 'array'],
                'module_permissions.*' => ['nullable'], // Allow nested arrays, we'll validate booleans manually
                'staff_id' => ['required', 'integer', 'exists:staff,id']
            ]);

            // Recursively validate that all permission values are booleans
            $validatePermissionsAreBoolean = function($permissions) use (&$validatePermissionsAreBoolean) {
                foreach ($permissions as $key => $value) {
                    if (is_array($value)) {
                        $validatePermissionsAreBoolean($value);
                    } else {
                        if (!is_bool($value) && $value !== 0 && $value !== 1 && $value !== '0' && $value !== '1' && $value !== 'true' && $value !== 'false') {
                            throw \Illuminate\Validation\ValidationException::withMessages([
                                'module_permissions' => ["Permission '{$key}' must be a boolean value"]
                            ]);
                        }
                    }
                }
            };
            
            // Flatten nested permissions and ensure all are booleans
            // IMPORTANT: This should NOT be called if permissions are already flat!
            // The frontend sends flat permissions like: residentsRecords_main_records_view: true
            // So we should NOT flatten them again
            $flattenPermissions = function($permissions, $prefix = '') use (&$flattenPermissions) {
                $result = [];
                foreach ($permissions as $key => $value) {
                    $fullKey = $prefix ? "{$prefix}_{$key}" : $key;
                    if (is_array($value)) {
                        // Only recurse if it's a nested array structure
                        // If it's already a flat key-value structure, don't flatten
                        $result = array_merge($result, $flattenPermissions($value, $fullKey));
                    } else {
                        // Convert to boolean
                        $result[$fullKey] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                    }
                }
                return $result;
            };
            
            // Process incoming permissions
            // The frontend sends FLAT permissions like: residentsRecords_main_records_view: true
            // So we should NOT flatten them - they're already in the correct format
            $incomingPermissions = $request->module_permissions;
            if (!empty($incomingPermissions) && is_array($incomingPermissions)) {
                // Check if permissions are nested (have array values that are NOT booleans)
                // If keys contain underscores like "residentsRecords_main_records_view", they're already flat
                $hasNested = false;
                $hasFlatKeys = false;
                foreach ($incomingPermissions as $key => $value) {
                    // Check if key contains underscores (indicating flat format)
                    if (strpos($key, '_') !== false) {
                        $hasFlatKeys = true;
                    }
                    // If value is an array AND the key doesn't contain underscores, it's nested
                    if (is_array($value) && strpos($key, '_') === false) {
                        $hasNested = true;
                    }
                }
                
                // If we have flat keys (with underscores), don't flatten - they're already flat
                if ($hasFlatKeys && !$hasNested) {
                    // Permissions are already flat (e.g., ['residentsRecords_main_records_view' => true])
                    // Just ensure they're booleans
                    Log::info('Permissions are already flat, normalizing booleans...', [
                        'sample_keys' => array_slice(array_keys($incomingPermissions), 0, 5)
                    ]);
                    foreach ($incomingPermissions as $key => $value) {
                        $incomingPermissions[$key] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                    }
                } elseif ($hasNested) {
                    // Permissions are nested (e.g., ['residentsRecords' => ['main_records' => ['view' => true]]])
                    // Flatten them
                    Log::info('Permissions are nested, flattening...');
                    $incomingPermissions = $flattenPermissions($incomingPermissions);
                } else {
                    // Default: just normalize booleans
                    foreach ($incomingPermissions as $key => $value) {
                        $incomingPermissions[$key] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                    }
                }
                
                Log::info('Processed incoming permissions', [
                    'count' => count($incomingPermissions),
                    'sample_keys' => array_slice(array_keys($incomingPermissions), 0, 10),
                    'residents_keys' => array_filter(array_keys($incomingPermissions), function($k) {
                        return strpos($k, 'residents') !== false;
                    })
                ]);
            }
            
            // SIMPLIFIED: Just use incoming permissions directly
            // The frontend sends ALL permissions (including nested ones), so we don't need to merge
            // Just normalize all values to booleans
            $finalPermissions = [];
            foreach ($incomingPermissions as $key => $value) {
                $finalPermissions[$key] = filter_var($value, FILTER_VALIDATE_BOOLEAN);
            }
            
            Log::info('Using incoming permissions directly (simplified)', [
                'incoming_count' => count($incomingPermissions),
                'final_count' => count($finalPermissions),
                'has_residentsRecords_main_records_view' => isset($finalPermissions['residentsRecords_main_records_view']),
                'residentsRecords_main_records_view_value' => $finalPermissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'has_residentsRecords_main_records_edit' => isset($finalPermissions['residentsRecords_main_records_edit']),
                'residentsRecords_main_records_edit_value' => $finalPermissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'has_residentsRecords_main_records_disable' => isset($finalPermissions['residentsRecords_main_records_disable']),
                'residentsRecords_main_records_disable_value' => $finalPermissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
            ]);
            
            // Debug: Check if nested permissions are present
            $nestedKeys = array_filter(array_keys($finalPermissions), function($key) {
                return strpos($key, '_') !== false && strpos($key, '_', strpos($key, '_') + 1) !== false;
            });
            
            Log::info('Nested permission keys found', [
                'nested_keys' => $nestedKeys,
                'count' => count($nestedKeys)
            ]);
            
            // Log what we're about to save
            Log::info('StaffController@updateModulePermissions - Final permissions to save', [
                'staff_id' => $staff->id,
                'incoming_keys' => array_keys($incomingPermissions),
                'final_keys' => array_keys($finalPermissions),
                'residents_related_keys' => array_filter(array_keys($finalPermissions), function($key) {
                    return strpos($key, 'residents') !== false;
                }),
                'sample_permissions' => array_intersect_key($finalPermissions, array_flip([
                    'residentsRecords',
                    'residentsRecords_main_records',
                    'residentsRecords_main_records_view',
                    'residentsRecords_main_records_edit',
                    'residentsRecords_main_records_disable'
                ]))
            ]);
            
            // Log the permissions being saved BEFORE save
            Log::info('Saving staff permissions - BEFORE save', [
                'staff_id' => $staff->id,
                'final_permissions_to_save' => $finalPermissions,
                'residentsRecords_main_records_view' => $finalPermissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'residentsRecords_main_records_edit' => $finalPermissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'residentsRecords_main_records_disable' => $finalPermissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
                'residentsRecords_main_records' => $finalPermissions['residentsRecords_main_records'] ?? 'NOT_SET',
                'current_db_value' => $staff->module_permissions,
            ]);
            
            // Use direct DB update to ensure it always works
            // Laravel's array comparison might not detect changes correctly
            $jsonEncoded = json_encode($finalPermissions, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            
            // Get current value for comparison
            $currentDbValue = \DB::table('staff')->where('id', $staff->id)->value('module_permissions');
            $currentDecoded = json_decode($currentDbValue, true);
            $currentJson = json_encode($currentDecoded ?? [], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $isDifferent = $currentJson !== $jsonEncoded;
            
            Log::info('About to save permissions using direct DB update', [
                'staff_id' => $staff->id,
                'final_permissions_count' => count($finalPermissions),
                'json_length' => strlen($jsonEncoded),
                'is_different' => $isDifferent,
                'current_json_length' => strlen($currentJson),
                'residentsRecords_main_records_view' => $finalPermissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'residentsRecords_main_records_edit' => $finalPermissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'residentsRecords_main_records_disable' => $finalPermissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
                'current_has_view' => isset($currentDecoded['residentsRecords_main_records_view']) ? $currentDecoded['residentsRecords_main_records_view'] : 'NOT_SET',
            ]);
            
            // ALWAYS use direct DB update to bypass Laravel's change detection issues with arrays
            // Laravel's array casting sometimes doesn't detect changes correctly
            $updateResult = \DB::table('staff')
                ->where('id', $staff->id)
                ->update([
                    'module_permissions' => $finalPermissions,
                    'updated_at' => now()
                ]);
            
            Log::info('Direct DB update executed', [
                'staff_id' => $staff->id,
                'update_result' => $updateResult,
                'rows_affected' => $updateResult,
                'final_permissions_count' => count($finalPermissions),
                'residentsRecords_main_records_view' => $finalPermissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'residentsRecords_main_records_edit' => $finalPermissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'residentsRecords_main_records_disable' => $finalPermissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
            ]);
            
            // Refresh the model to get updated data
            $staff->refresh();
            
            // Update the model's attribute to keep it in sync
            $staff->module_permissions = $finalPermissions;
            
            Log::info('Staff permissions saved', [
                'staff_id' => $staff->id,
                'update_result' => $updateResult,
                'saved_permissions' => $staff->module_permissions,
                'residentsRecords_main_records_view' => $staff->module_permissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'residentsRecords_main_records_edit' => $staff->module_permissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'residentsRecords_main_records_disable' => $staff->module_permissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
                'residentsRecords_main_records' => $staff->module_permissions['residentsRecords_main_records'] ?? 'NOT_SET',
            ]);
            
            DB::commit();
            
            // Verify what was actually saved by querying database directly
            $verifyDb = \DB::table('staff')->where('id', $staff->id)->value('module_permissions');
            $verifyDecoded = json_decode($verifyDb, true);
            
            Log::info('Verification after save and commit', [
                'staff_id' => $staff->id,
                'model_has_view' => $staff->module_permissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'model_has_edit' => $staff->module_permissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'model_has_disable' => $staff->module_permissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
                'db_has_view' => isset($verifyDecoded['residentsRecords_main_records_view']) ? $verifyDecoded['residentsRecords_main_records_view'] : 'NOT_SET',
                'db_has_edit' => isset($verifyDecoded['residentsRecords_main_records_edit']) ? $verifyDecoded['residentsRecords_main_records_edit'] : 'NOT_SET',
                'db_has_disable' => isset($verifyDecoded['residentsRecords_main_records_disable']) ? $verifyDecoded['residentsRecords_main_records_disable'] : 'NOT_SET',
            ]);

            // Return success response with saved permissions for verification
            return response()->json([
                'message' => 'Permissions updated successfully',
                'staff' => $staff,
                'saved_permissions' => $staff->module_permissions,
                'residents_related_keys' => array_filter(array_keys($staff->module_permissions ?? []), function($key) {
                    return strpos($key, 'residents') !== false;
                }),
                'residentsRecords_main_records_view' => $staff->module_permissions['residentsRecords_main_records_view'] ?? 'NOT_SET',
                'residentsRecords_main_records_edit' => $staff->module_permissions['residentsRecords_main_records_edit'] ?? 'NOT_SET',
                'residentsRecords_main_records_disable' => $staff->module_permissions['residentsRecords_main_records_disable'] ?? 'NOT_SET',
                'residentsRecords_main_records' => $staff->module_permissions['residentsRecords_main_records'] ?? 'NOT_SET',
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            DB::rollBack();
            Log::error('Validation error updating permissions', [
                'message' => $e->getMessage(),
                'errors' => $e->validator->errors()->all(),
                'request_data' => $request->all()
            ]);
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $e->validator->errors()->all()
            ], 422);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            Log::error('Staff not found: ' . $e->getMessage());
            return response()->json([
                'message' => 'Staff member not found'
            ], 404);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error updating permissions', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString(),
                'staff_id' => $id,
                'request_data' => $request->all()
            ]);
            return response()->json([
                'message' => 'An error occurred while updating permissions',
                'error' => config('app.debug') ? $e->getMessage() : 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get current staff member's profile
     */
    public function myProfile(Request $request)
    {
        try {
            $user = $request->user();
            
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                return response()->json([
                    'message' => 'Staff profile not found. Please complete your profile first.'
                ], 404);
            }
            
            $profile = $staff->profile;
            
            return response()->json([
                'staff' => $staff,
                'profile' => $profile,
                'profile_completed' => $profile ? $profile->profile_completed : false
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching staff profile: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch staff profile'
            ], 500);
        }
    }

    /**
     * Create or update staff profile
     */
    public function updateProfile(Request $request)
    {
        try {
            $user = $request->user();
            
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                return response()->json([
                    'message' => 'Staff record not found'
                ], 404);
            }

            $validator = Validator::make($request->all(), [
                'first_name' => 'nullable|string|max:255',
                'middle_name' => 'nullable|string|max:255',
                'last_name' => 'nullable|string|max:255',
                'name_suffix' => 'nullable|string|max:255',
                'birth_date' => 'nullable|date',
                'birth_place' => 'nullable|string|max:255',
                'age' => 'nullable|integer|min:1|max:120',
                'nationality' => 'nullable|string|max:255',
                'sex' => 'nullable|string|in:Male,Female',
                'civil_status' => 'nullable|string|in:Single,Married,Widowed,Divorced,Separated',
                'religion' => 'nullable|string|max:255',
                'email' => 'required|email|max:255',
                'mobile_number' => 'nullable|string|max:20',
                'landline_number' => 'nullable|string|max:20',
                'current_address' => 'nullable|string',
                'current_photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
                'department' => 'nullable|string|max:255',
                'position' => 'nullable|string|max:255',
                'employee_id' => 'nullable|string|max:255',
                'hire_date' => 'nullable|date',
                'employment_status' => 'nullable|string|in:active,inactive,terminated,on_leave',
                'educational_attainment' => 'nullable|string|max:255',
                'work_experience' => 'nullable|string',
                'emergency_contact_name' => 'nullable|string|max:255',
                'emergency_contact_number' => 'nullable|string|max:20',
                'emergency_contact_relationship' => 'nullable|string|max:255',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $data = $validator->validated();

            // Handle photo upload
            if ($request->hasFile('current_photo')) {
                $photo = $request->file('current_photo');
                $photoName = time() . '_' . $photo->getClientOriginalName();
                $photoPath = $photo->storeAs('staff-photos', $photoName, 'public');
                $data['current_photo'] = $photoPath;
            }

            // Check if profile exists
            $profile = $staff->profile;
            
            if ($profile) {
                // Update existing profile
                $profile->update($data);
                $profile->profile_completed = true;
                $profile->save();
            } else {
                // Create new profile
                $data['user_id'] = $user->id;
                $data['staff_id'] = $staff->id;
                $data['profile_completed'] = true;
                
                $profile = StaffProfile::create($data);
            }

            // Update staff record with basic info (only update fields that are provided)
            $staffUpdateData = [];
            
            // Build full name if name parts are provided
            if (!empty($data['first_name']) || !empty($data['last_name'])) {
                $nameParts = array_filter([
                    $data['first_name'] ?? '',
                    $data['middle_name'] ?? '',
                    $data['last_name'] ?? ''
                ]);
                $staffUpdateData['name'] = implode(' ', $nameParts);
            }
            
            if (isset($data['email'])) $staffUpdateData['email'] = $data['email'];
            if (isset($data['department'])) $staffUpdateData['department'] = $data['department'];
            if (isset($data['position'])) $staffUpdateData['position'] = $data['position'];
            if (isset($data['mobile_number'])) $staffUpdateData['contact_number'] = $data['mobile_number'];
            if (isset($data['birth_date'])) $staffUpdateData['birthdate'] = $data['birth_date'];
            if (isset($data['sex'])) $staffUpdateData['gender'] = $data['sex'];
            if (isset($data['civil_status'])) $staffUpdateData['civil_status'] = $data['civil_status'];
            if (isset($data['current_address'])) $staffUpdateData['address'] = $data['current_address'];
            
            if (!empty($staffUpdateData)) {
                $staff->update($staffUpdateData);
            }

            return response()->json([
                'message' => 'Staff profile updated successfully',
                'staff' => $staff->fresh(),
                'profile' => $profile->fresh()
            ]);

        } catch (\Exception $e) {
            Log::error('Error updating staff profile: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to update staff profile'
            ], 500);
        }
    }

    /**
     * Get staff profile completion status
     */
    public function profileStatus(Request $request)
    {
        try {
            $user = $request->user();
            
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                return response()->json([
                    'isComplete' => false,
                    'message' => 'Staff record not found'
                ]);
            }
            
            $profile = $staff->profile;
            
            return response()->json([
                'isComplete' => $profile ? $profile->profile_completed : false,
                'has_profile' => $profile ? true : false,
                'message' => $profile ? 'Profile found' : 'No profile found'
            ]);
        } catch (\Exception $e) {
            Log::error('Error checking staff profile status: ' . $e->getMessage());
            return response()->json([
                'isComplete' => false,
                'message' => 'Failed to check profile status'
            ], 500);
        }
    }

    /**
     * Get dashboard statistics for staff
     */
    public function dashboard(Request $request)
    {
        try {
            $user = $request->user();
            
            // Get staff record
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                return response()->json([
                    'message' => 'Staff record not found'
                ], 404);
            }

            // Get statistics based on staff permissions
            $permissions = $staff->module_permissions ?? [];
            $statistics = [
                'total_residents' => 0,
                'certificates_issued' => 0,
                'pending_requests' => 0,
                'household_records' => 0,
                'blotter_reports' => 0,
                'barangay_officials' => 0,
                'barangay_staff' => 0,
            ];

            // Check if staff has residents permission
            if (isset($permissions['residentsRecords']) && $permissions['residentsRecords']) {
                $statistics['total_residents'] = \App\Models\Resident::count();
                $statistics['household_records'] = \App\Models\Household::count();
            }

            // Check if staff has documents permission
            if (isset($permissions['documentsRecords']) && $permissions['documentsRecords']) {
                $statistics['certificates_issued'] = \App\Models\DocumentRequest::where('status', 'completed')->count();
                $statistics['pending_requests'] = \App\Models\DocumentRequest::where('status', 'pending')->count();
            }

            // Check if staff has blotter permission
            if (isset($permissions['blotterRecords']) && $permissions['blotterRecords']) {
                $statistics['blotter_reports'] = \App\Models\BlotterRecord::count();
            }

            // Check if staff has officials permission
            if (isset($permissions['barangayOfficials']) && $permissions['barangayOfficials']) {
                $statistics['barangay_officials'] = \App\Models\BarangayMember::count();
            }

            // Check if staff has staff management permission
            if (isset($permissions['staffManagement']) && $permissions['staffManagement']) {
                $statistics['barangay_staff'] = Staff::where('active', true)->count();
            }

            return response()->json([
                'statistics' => $statistics,
                'staff_info' => [
                    'name' => $staff->name,
                    'department' => $staff->department,
                    'position' => $staff->position,
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching staff dashboard statistics: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch dashboard statistics'
            ], 500);
        }
    }

    /**
     * Get residents list for staff
     */
    public function residentsList(Request $request)
    {
        try {
            $user = $request->user();
            
            // Debug logging
            Log::info('StaffController@residentsList - User ID: ' . $user->id);
            
            // Get staff record
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                Log::warning('StaffController@residentsList - Staff record not found for user ID: ' . $user->id);
                return response()->json([
                    'message' => 'Staff record not found'
                ], 404);
            }

            // Debug logging
            Log::info('StaffController@residentsList - Staff found: ' . $staff->id);
            Log::info('StaffController@residentsList - Staff module_permissions: ' . json_encode($staff->module_permissions));

            // Check if staff has residents permission
            $permissions = $staff->module_permissions ?? [];
            if (!isset($permissions['residentsRecords']) || !$permissions['residentsRecords']) {
                Log::warning('StaffController@residentsList - No residents permission. Permissions: ' . json_encode($permissions));
                return response()->json([
                    'message' => 'You do not have permission to access residents data',
                    'debug' => [
                        'permissions' => $permissions,
                        'has_residentsRecords_key' => isset($permissions['residentsRecords']),
                        'residentsRecords_value' => $permissions['residentsRecords'] ?? 'not_set'
                    ]
                ], 403);
            }

            // Get residents data (same as admin endpoint but with staff permission check)
            $residents = \App\Models\Resident::with(['profile', 'user'])
                ->orderBy('created_at', 'desc')
                ->get();

            Log::info('StaffController@residentsList - Residents query successful', [
                'count' => $residents->count()
            ]);

            $response = [
                'residents' => $residents,
                'message' => 'Residents data retrieved successfully'
            ];

            Log::info('StaffController@residentsList - Response prepared', [
                'response_keys' => array_keys($response),
                'residents_count' => count($response['residents']),
                'first_resident_keys' => $residents->first() ? array_keys($residents->first()->toArray()) : 'no_residents'
            ]);

            return response()->json($response);

        } catch (\Exception $e) {
            Log::error('Error fetching residents list for staff: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch residents data'
            ], 500);
        }
    }

    /**
     * Get document requests for staff
     */
    public function documentRequests(Request $request)
    {
        try {
            $user = $request->user();
            
            // Debug logging
            Log::info('StaffController@documentRequests - User ID: ' . $user->id);
            
            // Get staff record
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                Log::warning('StaffController@documentRequests - Staff record not found for user ID: ' . $user->id);
                return response()->json([
                    'message' => 'Staff record not found'
                ], 404);
            }

            // Debug logging
            Log::info('StaffController@documentRequests - Staff found: ' . $staff->id);
            Log::info('StaffController@documentRequests - Staff module_permissions: ' . json_encode($staff->module_permissions));

            // Check if staff has documents permission - but allow access if no permissions are set (fallback for existing staff)
            $permissions = $staff->module_permissions ?? [];
            $hasDocumentsPermission = isset($permissions['documentsRecords']) && $permissions['documentsRecords'];
            $hasNoPermissionsSet = empty($permissions) || count(array_filter($permissions)) === 0;
            
            if (!$hasDocumentsPermission && !$hasNoPermissionsSet) {
                Log::warning('StaffController@documentRequests - No documents permission. Permissions: ' . json_encode($permissions));
                return response()->json([
                    'message' => 'You do not have permission to access document requests data',
                    'debug' => [
                        'permissions' => $permissions,
                        'has_documentsRecords_key' => isset($permissions['documentsRecords']),
                        'documentsRecords_value' => $permissions['documentsRecords'] ?? 'not_set'
                    ]
                ], 403);
            }

            // Get document requests data (same as admin endpoint but with staff permission check)
            $requests = \App\Models\DocumentRequest::with(['user:id,email'])
                ->select([
                    'id', 'user_id', 'document_type', 'certification_type', 'fields', 
                    'certification_data', 'status', 'processing_notes', 'priority',
                    'estimated_completion', 'completed_at', 'attachment', 'pdf_path',
                    'payment_amount', 'payment_status', 'payment_notes', 'created_at', 'updated_at'
                ])
                ->orderBy('created_at', 'desc')
                ->get();
            
            // Manually load residents to avoid complex joins
            $userIds = $requests->pluck('user_id')->unique();
            $residents = \App\Models\Resident::whereIn('user_id', $userIds)
                ->select(['id', 'user_id', 'first_name', 'last_name', 'email'])
                ->get()
                ->keyBy('user_id');
            
            // Attach residents to requests
            $requests->each(function ($request) use ($residents) {
                $request->resident = $residents->get($request->user_id);
            });
            
            Log::info('StaffController@documentRequests - Successfully fetched ' . $requests->count() . ' document requests');
            
            return response()->json($requests);
            
        } catch (\Exception $e) {
            Log::error('Error fetching document requests for staff: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch document requests data'
            ], 500);
        }
    }

    /**
     * Get blotter requests for staff
     */
    public function blotterRequests(Request $request)
    {
        try {
            $user = $request->user();
            
            // Debug logging
            Log::info('StaffController@blotterRequests - User ID: ' . $user->id);
            
            // Get staff record
            $staff = Staff::where('user_id', $user->id)->first();
            
            if (!$staff) {
                Log::warning('StaffController@blotterRequests - Staff record not found for user ID: ' . $user->id);
                return response()->json([
                    'message' => 'Staff record not found'
                ], 404);
            }

            // Debug logging
            Log::info('StaffController@blotterRequests - Staff found: ' . $staff->id);
            Log::info('StaffController@blotterRequests - Staff module_permissions: ' . json_encode($staff->module_permissions));

            // Check if staff has blotter permission - but allow access if no permissions are set (fallback for existing staff)
            $permissions = $staff->module_permissions ?? [];
            $hasBlotterPermission = isset($permissions['blotterRecords']) && $permissions['blotterRecords'];
            $hasNoPermissionsSet = empty($permissions) || count(array_filter($permissions)) === 0;
            
            if (!$hasBlotterPermission && !$hasNoPermissionsSet) {
                Log::warning('StaffController@blotterRequests - No blotter permission. Permissions: ' . json_encode($permissions));
                return response()->json([
                    'message' => 'You do not have permission to access blotter requests data',
                    'debug' => [
                        'permissions' => $permissions,
                        'has_blotterRecords_key' => isset($permissions['blotterRecords']),
                        'blotterRecords_value' => $permissions['blotterRecords'] ?? 'not_set'
                    ]
                ], 403);
            }

            // Get blotter requests data (same as admin endpoint but with staff permission check)
            $requests = \App\Models\BlotterRequest::with(['user', 'resident'])->orderBy('created_at', 'desc')->get();
            
            Log::info('StaffController@blotterRequests - Successfully fetched ' . $requests->count() . ' blotter requests');
            
            return response()->json($requests);
            
        } catch (\Exception $e) {
            Log::error('Error fetching blotter requests for staff: ' . $e->getMessage());
            return response()->json([
                'message' => 'Failed to fetch blotter requests data'
            ], 500);
        }
    }
}