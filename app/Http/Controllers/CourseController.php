<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function index(Request $request)
    {
        $query = Course::query();

        // Handle status filter (active, archived, all)
        $status = $request->get('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'active') {
            $query->whereNull('deleted_at');
        }
        // 'all' includes both

        // Search filter
        if ($request->has('q')) {
            $q = $request->get('q');
            $query->where(function($subQuery) use ($q) {
                $subQuery->where('course_code', 'like', "%{$q}%")
                         ->orWhere('course_name', 'like', "%{$q}%");
            });
        }

        // Department filter
        if ($request->has('department')) {
            $query->where('department_code', $request->get('department'));
        }

        $courses = $query->orderBy('course_code')->get();
        return response()->json($courses);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_code' => 'required|string|unique:courses,course_code|max:20',
            'course_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'department_code' => 'nullable|string|max:20',
            'units' => 'nullable|integer|min:1|max:10',
        ]);

        $course = Course::create($validated);
        return response()->json(['message' => 'Course created', 'course' => $course], 201);
    }

    public function show(Course $course)
    {
        return response()->json($course);
    }

    public function update(Request $request, Course $course)
    {
        $validated = $request->validate([
            'course_code' => 'required|string|max:20|unique:courses,course_code,' . $course->id,
            'course_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'department_code' => 'nullable|string|max:20',
            'units' => 'nullable|integer|min:1|max:10',
        ]);

        $course->update($validated);
        return response()->json(['message' => 'Course updated', 'course' => $course->fresh()]);
    }

    public function destroy(Course $course)
    {
        $course->delete();
        return response()->json(['message' => 'Course archived']);
    }

    public function restore($id)
    {
        $course = Course::onlyTrashed()->findOrFail($id);
        $course->restore();
        return response()->json(['message' => 'Course restored', 'course' => $course]);
    }
}
