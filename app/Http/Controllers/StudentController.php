<?php

namespace App\Http\Controllers;

use App\Models\Student;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    public function index(Request $request)
    {
        $perPage = max(1, min(100, (int) $request->query('per_page', 10)));

        $query = Student::query();

        // Status filter: active (default) | archived | all
        $status = $request->query('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'all') {
            $query->withTrashed();
        }

        // Search across id, student_number, first/last name, email
        if ($q = $request->query('q')) {
            $query->where(function ($w) use ($q) {
                $w->where('student_number', 'like', "%{$q}%")
                  ->orWhere('first_name', 'like', "%{$q}%")
                  ->orWhere('last_name', 'like', "%{$q}%")
                  ->orWhere('email', 'like', "%{$q}%");
            });
        }

        // Field filters
        if ($sy = $request->query('school_year')) {
            $query->where('school_year', $sy);
        }
        if ($sem = $request->query('semester')) {
            $query->where('semester', (int) $sem);
        }
        if ($yl = $request->query('year_level')) {
            $query->where('year_level', (int) $yl);
        }
        if ($dept = $request->query('department')) {
            $query->where('department', $dept);
        }
        if ($course = $request->query('course_code')) {
            $query->where('course_code', $course);
        }

        $students = $query->orderByDesc('id')->paginate($perPage);
        return response()->json($students);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_number' => 'nullable|string|max:50|unique:students,student_number',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'nullable|email|unique:students,email',
            'year_level' => 'nullable|integer|min:1|max:10',
            'school_year' => 'nullable|string|max:20', // e.g., 2024-2025
            'semester' => 'nullable|integer|in:1,2',
            'department' => 'nullable|string|max:100',
            'course_code' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:255',
        ]);

        $student = Student::create($validated);
        return response()->json(['message' => 'Student created', 'student' => $student], 201);
    }

    public function show(Student $student)
    {
        return response()->json($student);
    }

    public function update(Request $request, Student $student)
    {
        $validated = $request->validate([
            'student_number' => 'nullable|string|max:50|unique:students,student_number,' . $student->id,
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'email' => 'nullable|email|unique:students,email,' . $student->id,
            'year_level' => 'nullable|integer|min:1|max:10',
            'school_year' => 'nullable|string|max:20',
            'semester' => 'nullable|integer|in:1,2',
            'department' => 'nullable|string|max:100',
            'course_code' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:255',
        ]);

        $student->update($validated);
        return response()->json(['message' => 'Student updated', 'student' => $student->fresh()]);
    }

    public function destroy(Student $student)
    {
        $student->delete();
        return response()->json(['message' => 'Student archived']);
    }

    public function restore($id)
    {
        $student = Student::withTrashed()->findOrFail($id);
        $student->restore();
        return response()->json(['message' => 'Student restored', 'student' => $student]);
    }
}
