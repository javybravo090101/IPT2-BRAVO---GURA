<?php

namespace Database\Factories;

use App\Models\Student;
use Illuminate\Database\Eloquent\Factories\Factory;

class StudentFactory extends Factory
{
    protected $model = Student::class;

    public function definition(): array
    {
        $startYear = $this->faker->numberBetween(2019, 2025);
        return [
            'student_number' => $this->faker->unique()->numerify('S#####'),
            'first_name' => $this->faker->firstName(),
            'last_name' => $this->faker->lastName(),
            'email' => $this->faker->unique()->safeEmail(),
            'year_level' => $this->faker->numberBetween(1, 4),
            'school_year' => sprintf('%d-%d', $startYear, $startYear + 1),
            'semester' => $this->faker->randomElement([1, 2]),
            'department' => $this->faker->randomElement(['CIT', 'CBA', 'NURS', 'EDUC', 'CAS']),
            'address' => $this->faker->address(),
        ];
    }
}
