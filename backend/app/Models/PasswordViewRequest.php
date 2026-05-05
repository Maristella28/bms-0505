<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PasswordViewRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'account_type',
        'account_id',
        'requested_by',
        'status',
        'reason',
        'requested_at',
        'responded_at',
        'account_response',
        'token',
    ];

    protected $casts = [
        'requested_at' => 'datetime',
        'responded_at' => 'datetime',
    ];

    /**
     * Relationship: Request belongs to a staff member (if account_type is 'staff').
     */
    public function staff()
    {
        return $this->belongsTo(Staff::class, 'account_id');
    }

    /**
     * Relationship: Request belongs to a resident (if account_type is 'resident').
     */
    public function resident()
    {
        return $this->belongsTo(\App\Models\Resident::class, 'account_id');
    }

    /**
     * Relationship: Request belongs to a user/admin (if account_type is 'admin').
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'account_id');
    }

    /**
     * Relationship: Request was made by an admin/user.
     */
    public function requestedBy()
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    /**
     * Get the account holder based on account_type.
     */
    public function getAccountHolderAttribute()
    {
        return match($this->account_type) {
            'staff' => $this->staff,
            'resident' => $this->resident,
            'admin' => $this->user,
            default => null,
        };
    }
}
