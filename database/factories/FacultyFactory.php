<?php

namespace Database\Factories;

use App\Models\Faculty;
use Illuminate\Database\Eloquent\Factories\Factory;

class FacultyFactory extends Factory
{
    protected $model = Faculty::class;

    public function definition(): array
    {
        $startYear = $this->faker->numberBetween(2019, 2025);
        return [
            'faculty_number' => $this->faker->unique()->numerify('F#####'),
            'first_name' => $this->faker->firstName(),
            'last_name' => $this->faker->lastName(),
            'email' => $this->faker->unique()->safeEmail(),
            'department' => $this->faker->randomElement(['CIT', 'CBA', 'NURS', 'EDUC', 'CAS']),
            'address' => $this->faker->address(),
            'school_year' => sprintf('%d-%d', $startYear, $startYear + 1),
            'semester' => $this->faker->randomElement([1, 2]),
        ];
    }
}
