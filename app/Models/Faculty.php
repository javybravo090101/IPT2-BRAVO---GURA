<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Faculty extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'faculty_number',
        'first_name',
        'last_name',
        'email',
        'department',
        'address',
        'school_year',
        'semester',
    ];

    protected $casts = [
        'semester' => 'integer',
    ];
}
