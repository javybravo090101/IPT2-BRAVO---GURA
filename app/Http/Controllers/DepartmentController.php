<?php

namespace App\Http\Controllers;

use App\Models\Department;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index(Request $request)
    {
        $query = Department::query();

        $status = $request->get('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'active') {
            $query->whereNull('deleted_at');
        }

        if ($request->has('q')) {
            $q = $request->get('q');
            $query->where(function($subQuery) use ($q) {
                $subQuery->where('department_code', 'like', "%{$q}%")
                         ->orWhere('department_name', 'like', "%{$q}%");
            });
        }

        $departments = $query->withCount(['students', 'faculties'])->orderBy('department_code')->get();
        return response()->json($departments);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'department_code' => 'required|string|unique:departments,department_code|max:20',
            'department_name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $department = Department::create($validated);
        return response()->json(['message' => 'Department created', 'department' => $department], 201);
    }

    public function show(Department $department)
    {
        $department->loadCount(['students', 'faculties']);
        return response()->json($department);
    }

    public function update(Request $request, Department $department)
    {
        $validated = $request->validate([
            'department_code' => 'required|string|max:20|unique:departments,department_code,' . $department->id,
            'department_name' => 'required|string|max:255',
            'description' => 'nullable|string',
        ]);

        $department->update($validated);
        return response()->json(['message' => 'Department updated', 'department' => $department->fresh()]);
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return response()->json(['message' => 'Department archived']);
    }

    public function restore($id)
    {
        $department = Department::onlyTrashed()->findOrFail($id);
        $department->restore();
        return response()->json(['message' => 'Department restored', 'department' => $department]);
    }
}
