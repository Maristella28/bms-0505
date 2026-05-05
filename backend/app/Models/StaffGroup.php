<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StaffGroup extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'module_permissions',
        'active',
    ];

    protected $casts = [
        'module_permissions' => 'array',
        'active' => 'boolean',
    ];

    /**
     * Relationship: Group has many staff members.
     */
    public function staff()
    {
        return $this->hasMany(Staff::class, 'staff_group_id');
    }

    /**
     * Get the count of staff members in this group.
     */
    public function getStaffCountAttribute()
    {
        return $this->staff()->count();
    }
}
