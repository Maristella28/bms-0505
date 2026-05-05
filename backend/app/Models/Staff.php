<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Staff extends Model
{
    use HasFactory;

    protected $casts = [
        'permissions' => 'array',
        'module_permissions' => 'array',
        'email_verified_at' => 'datetime',
        'active' => 'boolean'
    ];

    protected $fillable = [
        'user_id',
        'staff_group_id',
        'name',
        'email',
        'plain_password',
        'department',
        'position',
        'contact_number',
        'birthdate',
        'gender',
        'permissions',
        'module_permissions',
        'civil_status',
        'address',
        'resident_id',
        'active'
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'plain_password', // Hidden by default, but accessible via getCredentials endpoint
    ];

    /**
     * Relationship: Staff has one profile.
     */
    public function profile()
    {
        return $this->hasOne(StaffProfile::class);
    }

    /**
     * Relationship: Staff belongs to a user.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship: Staff belongs to a group (optional).
     */
    public function group()
    {
        return $this->belongsTo(StaffGroup::class, 'staff_group_id');
    }

    /**
     * Get effective permissions (from group if in group, otherwise from individual permissions).
     */
    public function getEffectivePermissionsAttribute()
    {
        if ($this->group && $this->group->module_permissions) {
            return $this->group->module_permissions;
        }
        return $this->module_permissions ?? [];
    }
}