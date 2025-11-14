<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'student_number',
        'first_name',
        'last_name',
        'email',
        'year_level',
        'school_year',
        'semester',
        'department',
        'course_code',
        'address',
    ];

    protected $casts = [
        'year_level' => 'integer',
        'semester' => 'integer',
    ];
}
