<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function user_can_login_me_and_logout()
    {
        $user = User::factory()->create(['email' => 'admin@example.com']);

        // Login
        $res = $this->postJson('/api/login', [
            'email' => 'admin@example.com',
            'password' => 'password', // default from factory
        ]);
        $res->assertOk();
        $token = $res->json('token');
        $this->assertNotEmpty($token);

        // Me
        $me = $this->getJson('/api/me', [
            'Authorization' => 'Bearer ' . $token,
        ]);
        $me->assertOk()->assertJsonFragment(['email' => 'admin@example.com']);

        // Logout
        $logout = $this->postJson('/api/logout', [], [
            'Authorization' => 'Bearer ' . $token,
        ]);
        $logout->assertOk();

        // Me again should be unauthorized
        $this->getJson('/api/me', [
            'Authorization' => 'Bearer ' . $token,
        ])->assertStatus(401);
    }
}
