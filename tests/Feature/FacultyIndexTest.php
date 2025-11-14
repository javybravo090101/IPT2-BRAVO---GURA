<?php

namespace Tests\Feature;

use App\Models\Faculty;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FacultyIndexTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function it_returns_paginated_faculty_list()
    {
        Faculty::factory()->count(12)->create();

        $response = $this->getJson('/api/faculties?per_page=10');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'current_page',
                'data' => [
                    '*' => ['id', 'faculty_number', 'first_name', 'last_name', 'email', 'department', 'address', 'school_year', 'semester', 'created_at', 'updated_at']
                ],
                'last_page',
                'per_page',
                'total'
            ]);

        $this->assertCount(10, $response->json('data'));
    }
}
