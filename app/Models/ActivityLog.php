<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'action',
        'ip_address',
        'user_agent',
        'description',
        'metadata',
    ];

    protected $casts = [
        'metadata' => 'array',
        'created_at' => 'datetime',
    ];

    /**
     * Get the user that owns the activity log.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get formatted action name
     */
    public function getFormattedActionAttribute()
    {
        return ucwords(str_replace('_', ' ', $this->action));
    }

    /**
     * Get browser name from user agent
     */
    public function getBrowserAttribute()
    {
        if (!$this->user_agent) return 'Unknown';
        
        if (strpos($this->user_agent, 'Firefox') !== false) return 'Firefox';
        if (strpos($this->user_agent, 'Chrome') !== false) return 'Chrome';
        if (strpos($this->user_agent, 'Safari') !== false) return 'Safari';
        if (strpos($this->user_agent, 'Edge') !== false) return 'Edge';
        if (strpos($this->user_agent, 'Opera') !== false) return 'Opera';
        
        return 'Unknown';
    }
}
