<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $credentials['email'])->first();
        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        // Optionally purge old tokens
        $user->tokens()->where('name', 'web')->delete();

        $token = $user->createToken('web')->plainTextToken;

        // Log successful login
        $user->logActivity('login', 'User logged in successfully', [
            'login_at' => now()->toDateTimeString()
        ]);

        return response()->json([
            'token' => $token,
            'user' => $user,
        ]);
    }

    public function me(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }
        return response()->json($user);
    }

    public function logout(Request $request)
    {
        $user = $request->user();
        if ($user) {
            // Log logout activity before deleting tokens
            $user->logActivity('logout', 'User logged out');
            
            // Invalidate all tokens for this user (ensures the current one is deleted)
            $user->tokens()->delete();
        }
        return response()->json(['message' => 'Logged out successfully']);
    }
}
