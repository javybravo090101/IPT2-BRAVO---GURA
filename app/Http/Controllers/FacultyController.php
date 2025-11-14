<?php

namespace App\Http\Controllers;

use App\Models\Faculty;
use Illuminate\Http\Request;

class FacultyController extends Controller
{
    public function index(Request $request)
    {
        $perPage = max(1, min(100, (int) $request->query('per_page', 10)));
        $query = Faculty::query();

        $status = $request->query('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'all') {
            $query->withTrashed();
        }

        if ($q = $request->query('q')) {
            $query->where(function ($w) use ($q) {
                $w->where('faculty_number', 'like', "%{$q}%")
                  ->orWhere('first_name', 'like', "%{$q}%")
                  ->orWhere('last_name', 'like', "%{$q}%")
                  ->orWhere('email', 'like', "%{$q}%");
            });
        }

        if ($sy = $request->query('school_year')) {
            $query->where('school_year', $sy);
        }
        if ($sem = $request->query('semester')) {
            $query->where('semester', (int) $sem);
        }
        if ($dept = $request->query('department')) {
            $query->where('department', $dept);
        }

        return response()->json($query->orderByDesc('id')->paginate($perPage));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'faculty_number' => 'nullable|string|max:50|unique:faculties,faculty_number',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'nullable|email|unique:faculties,email',
            'department' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:255',
            'school_year' => 'nullable|string|max:20',
            'semester' => 'nullable|integer|in:1,2',
        ]);

        $faculty = Faculty::create($validated);
        return response()->json(['message' => 'Faculty created', 'faculty' => $faculty], 201);
    }

    public function show(Faculty $faculty)
    {
        return response()->json($faculty);
    }

    public function update(Request $request, Faculty $faculty)
    {
        $validated = $request->validate([
            'faculty_number' => 'nullable|string|max:50|unique:faculties,faculty_number,' . $faculty->id,
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'nullable|email|unique:faculties,email,' . $faculty->id,
            'department' => 'nullable|string|max:100',
            'address' => 'nullable|string|max:255',
            'school_year' => 'nullable|string|max:20',
            'semester' => 'nullable|integer|in:1,2',
        ]);

        $faculty->update($validated);
        return response()->json(['message' => 'Faculty updated', 'faculty' => $faculty->fresh()]);
    }

    public function destroy(Faculty $faculty)
    {
        $faculty->delete();
        return response()->json(['message' => 'Faculty archived']);
    }

    public function restore($id)
    {
        $faculty = Faculty::withTrashed()->findOrFail($id);
        $faculty->restore();
        return response()->json(['message' => 'Faculty restored', 'faculty' => $faculty]);
    }
}
