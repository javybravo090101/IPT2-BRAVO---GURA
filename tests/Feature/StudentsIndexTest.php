<?php

namespace Tests\Feature;

use App\Models\Student;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentsIndexTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function it_returns_paginated_students_list()
    {
        Student::factory()->count(15)->create();

        $response = $this->getJson('/api/students?per_page=10');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'current_page',
                'data' => [
                    '*' => ['id', 'student_number', 'first_name', 'last_name', 'email', 'year_level', 'created_at', 'updated_at']
                ],
                'last_page',
                'per_page',
                'total'
            ]);

        $this->assertCount(10, $response->json('data'));
    }
}
