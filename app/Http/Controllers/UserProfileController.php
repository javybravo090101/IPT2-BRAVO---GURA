<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;
use App\Models\ActivityLog;

class UserProfileController extends Controller
{
    /**
     * Get authenticated user's profile with activity logs
     */
    public function show(Request $request)
    {
        $user = $request->user();
        $user->load(['activityLogs' => function($query) {
            $query->latest()->limit(20);
        }]);
        
        $lastLogin = $user->activityLogs()->where('action', 'login')->first();
        
        return response()->json([
            'user' => $user,
            'stats' => [
                'total_logins' => $user->activityLogs()->where('action', 'login')->count(),
                'profile_updates' => $user->activityLogs()->where('action', 'profile_update')->count(),
                'password_changes' => $user->activityLogs()->where('action', 'password_change')->count(),
                'last_login' => $lastLogin ? $lastLogin->created_at : null,
            ]
        ]);
    }

    /**
     * Update user profile
     */
    public function update(Request $request)
    {
        $user = $request->user();
        
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'bio' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'string', 'max:255'],
            'date_of_birth' => ['nullable', 'date'],
        ]);

        $oldData = $user->only(array_keys($data));
        $user->update($data);
        
        // Log activity
        $user->logActivity('profile_update', 'Profile information updated', [
            'old' => $oldData,
            'new' => $data
        ]);

        return response()->json([
            'message' => 'Profile updated successfully',
            'user' => $user->fresh()
        ]);
    }

    /**
     * Update user password
     */
    public function updatePassword(Request $request)
    {
        $user = $request->user();
        
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        if (!Hash::check($data['current_password'], $user->password)) {
            return response()->json([
                'message' => 'Current password is incorrect',
                'errors' => ['current_password' => ['The current password is incorrect']]
            ], 422);
        }

        $user->update(['password' => Hash::make($data['password'])]);
        
        // Log activity
        $user->logActivity('password_change', 'Password changed successfully');

        return response()->json([
            'message' => 'Password updated successfully'
        ]);
    }

    /**
     * Upload profile photo
     */
    public function uploadPhoto(Request $request)
    {
        $user = $request->user();
        
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpeg,png,jpg,gif', 'max:2048'],
        ]);

        // Delete old photo if exists
        if ($user->photo_url) {
            $oldPath = str_replace('/storage/', '', parse_url($user->photo_url, PHP_URL_PATH));
            Storage::disk('public')->delete($oldPath);
        }

        $path = $request->file('photo')->store('profile_photos', 'public');
        $url = Storage::url($path);
        $user->update(['photo_url' => $url]);
        
        // Log activity
        $user->logActivity('photo_upload', 'Profile photo updated');

        return response()->json([
            'message' => 'Profile photo updated successfully',
            'photo_url' => $url
        ]);
    }

    /**
     * Upload background photo
     */
    public function uploadBackground(Request $request)
    {
        $user = $request->user();
        
        $request->validate([
            'background' => ['required', 'image', 'mimes:jpeg,png,jpg,gif', 'max:4096'],
        ]);

        // Delete old background if exists
        if ($user->background_url) {
            $oldPath = str_replace('/storage/', '', parse_url($user->background_url, PHP_URL_PATH));
            Storage::disk('public')->delete($oldPath);
        }

        $path = $request->file('background')->store('profile_backgrounds', 'public');
        $url = Storage::url($path);
        $user->update(['background_url' => $url]);
        
        // Log activity
        $user->logActivity('background_upload', 'Profile background updated');

        return response()->json([
            'message' => 'Background photo updated successfully',
            'background_url' => $url
        ]);
    }

    /**
     * Delete profile photo
     */
    public function deletePhoto(Request $request)
    {
        $user = $request->user();
        
        if ($user->photo_url) {
            $oldPath = str_replace('/storage/', '', parse_url($user->photo_url, PHP_URL_PATH));
            Storage::disk('public')->delete($oldPath);
            $user->update(['photo_url' => null]);
            
            // Log activity
            $user->logActivity('photo_delete', 'Profile photo deleted');
        }

        return response()->json([
            'message' => 'Profile photo deleted successfully'
        ]);
    }

    /**
     * Get activity logs
     */
    public function getActivityLogs(Request $request)
    {
        $user = $request->user();
        
        $perPage = $request->input('per_page', 15);
        $logs = $user->activityLogs()->paginate($perPage);

        return response()->json($logs);
    }

    /**
     * Clear old activity logs (keep last 100)
     */
    public function clearOldLogs(Request $request)
    {
        $user = $request->user();
        
        $keepIds = $user->activityLogs()->latest()->limit(100)->pluck('id');
        $deleted = $user->activityLogs()->whereNotIn('id', $keepIds)->delete();

        return response()->json([
            'message' => "Cleared {$deleted} old activity logs",
            'deleted_count' => $deleted
        ]);
    }

    /**
     * Toggle two-factor authentication
     */
    public function toggleTwoFactor(Request $request)
    {
        $user = $request->user();
        
        $user->update([
            'two_factor_enabled' => !$user->two_factor_enabled
        ]);

        $status = $user->two_factor_enabled ? 'enabled' : 'disabled';
        
        // Log activity
        $user->logActivity('two_factor_toggle', "Two-factor authentication {$status}");

        return response()->json([
            'message' => "Two-factor authentication {$status}",
            'two_factor_enabled' => $user->two_factor_enabled
        ]);
    }

    /**
     * Get profile statistics
     */
    public function getStats(Request $request)
    {
        $user = $request->user();
        
        $lastLogin = $user->activityLogs()->where('action', 'login')->first();
        $lastActivity = $user->activityLogs()->first();
        
        $stats = [
            'total_activities' => $user->activityLogs()->count(),
            'logins' => $user->activityLogs()->where('action', 'login')->count(),
            'profile_updates' => $user->activityLogs()->where('action', 'profile_update')->count(),
            'password_changes' => $user->activityLogs()->where('action', 'password_change')->count(),
            'photo_uploads' => $user->activityLogs()->where('action', 'photo_upload')->count(),
            'last_login' => $lastLogin ? $lastLogin->created_at : null,
            'last_activity' => $lastActivity ? $lastActivity->created_at : null,
            'member_since' => $user->created_at,
            'activities_by_action' => $user->activityLogs()
                ->selectRaw('action, count(*) as count')
                ->groupBy('action')
                ->pluck('count', 'action'),
        ];

        return response()->json($stats);
    }
}
