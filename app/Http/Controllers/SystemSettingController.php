<?php

namespace App\Http\Controllers;

use App\Models\SystemSetting;
use Illuminate\Http\Request;

class SystemSettingController extends Controller
{
    public function show(Request $request)
    {
        $settings = SystemSetting::query()->first();
        if (!$settings) {
            $settings = new SystemSetting([
                'school_name' => null,
                'current_school_year' => null,
                'current_semester' => null,
                'contact_email' => null,
            ]);
        }
        return response()->json($settings);
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'school_name' => 'nullable|string|max:190',
            'current_school_year' => 'nullable|string|max:20',
            'current_semester' => 'nullable|integer|in:1,2',
            'contact_email' => 'nullable|email',
        ]);

        $settings = SystemSetting::query()->first();
        if (!$settings) {
            $settings = SystemSetting::create($validated);
        } else {
            $settings->update($validated);
        }

        return response()->json(['message' => 'Settings saved', 'settings' => $settings->fresh()]);
    }
}
