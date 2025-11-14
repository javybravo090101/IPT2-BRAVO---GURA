<?php

namespace Tests\Feature;

use App\Models\Student;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentsFiltersTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function it_filters_by_sy_semester_year_department_and_search()
    {
        // Matching record
        Student::factory()->create([
            'first_name' => 'Alice',
            'last_name' => 'Garcia',
            'student_number' => 'S12345',
            'email' => 'alice@example.com',
            'school_year' => '2024-2025',
            'semester' => 1,
            'year_level' => 3,
            'department' => 'CIT',
        ]);
        // Non-matching variants
        Student::factory()->count(2)->create(['school_year' => '2023-2024']);
        Student::factory()->count(2)->create(['semester' => 2]);
        Student::factory()->count(2)->create(['year_level' => 1]);
        Student::factory()->count(2)->create(['department' => 'CBA']);

        $res = $this->getJson('/api/students?school_year=2024-2025&semester=1&year_level=3&department=CIT&q=S12345');
        $res->assertOk();
        $data = $res->json('data');
        $this->assertCount(1, $data);
        $this->assertSame('Alice', $data[0]['first_name']);
    }

    /** @test */
    public function it_archives_and_restores_student()
    {
        $s = Student::factory()->create();

        // Archive
        $this->deleteJson("/api/students/{$s->id}")->assertOk();
        // Active list excludes
        $this->getJson('/api/students')->assertOk()->assertJsonMissing(['id' => $s->id]);
        // Archived list includes
        $this->getJson('/api/students?status=archived')->assertOk()->assertJsonFragment(['id' => $s->id]);
        // Restore
        $this->postJson("/api/students/{$s->id}/restore")->assertOk();
        // Active list includes again
        $this->getJson('/api/students')->assertOk()->assertJsonFragment(['id' => $s->id]);
    }
}
