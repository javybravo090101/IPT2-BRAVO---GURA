<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SystemSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_name',
        'current_school_year',
        'current_semester',
        'contact_email',
    ];

    protected $casts = [
        'current_semester' => 'integer',
    ];
}
