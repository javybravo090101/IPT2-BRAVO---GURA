<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\SystemSetting;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('password'),
            ]
        );

        SystemSetting::updateOrCreate(
            ['id' => 1],
            [
                'school_name' => 'Father Saturnino Urios University',
                'current_school_year' => '2024-2025',
                'current_semester' => 1,
                'contact_email' => 'info@fsuu.edu.ph',
            ]
        );
    }
}
