<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Department;

class DepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $departments = [
            [
                'department_code' => 'CSP',
                'department_name' => 'Computer Science Program',
                'description' => 'Department focusing on computer science, programming, and software development.',
            ],
            [
                'department_code' => 'AP',
                'department_name' => 'Arts Program',
                'description' => 'Department for liberal arts, humanities, and creative studies.',
            ],
            [
                'department_code' => 'TEP',
                'department_name' => 'Teacher Education Program',
                'description' => 'Department preparing students for careers in education and teaching.',
            ],
            [
                'department_code' => 'ETP',
                'department_name' => 'Engineering Technology Program',
                'description' => 'Department focused on engineering technologies and applied sciences.',
            ],
            [
                'department_code' => 'BAP',
                'department_name' => 'Business Administration Program',
                'description' => 'Department covering business, management, accounting, and entrepreneurship.',
            ],
            [
                'department_code' => 'CJEP',
                'department_name' => 'Criminal Justice Education Program',
                'description' => 'Department for criminology, law enforcement, and justice studies.',
            ],
            [
                'department_code' => 'NP',
                'department_name' => 'Nursing Program',
                'description' => 'Department for nursing and healthcare education.',
            ],
            [
                'department_code' => 'THCMP',
                'department_name' => 'Tourism and Hospitality Management Program',
                'description' => 'Department for tourism, hospitality, culinary arts, and hotel management.',
            ],
        ];

        foreach ($departments as $dept) {
            Department::updateOrCreate(
                ['department_code' => $dept['department_code']],
                $dept
            );
        }
    }
}
