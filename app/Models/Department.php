<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'department_code',
        'department_name',
        'description',
    ];

    // Relationship to count students
    public function students()
    {
        return $this->hasMany(\App\Models\Student::class, 'department', 'department_code');
    }

    // Relationship to count faculties
    public function faculties()
    {
        return $this->hasMany(\App\Models\Faculty::class, 'department', 'department_code');
    }
}
