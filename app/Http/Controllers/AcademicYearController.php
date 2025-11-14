<?php

namespace App\Http\Controllers;

use App\Models\AcademicYear;
use Illuminate\Http\Request;

class AcademicYearController extends Controller
{
    public function index(Request $request)
    {
        $query = AcademicYear::query();

        $status = $request->get('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'active') {
            $query->whereNull('deleted_at');
        }

        $years = $query->orderBy('start_date', 'desc')->get();
        return response()->json($years);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'year_code' => 'required|string|unique:academic_years,year_code|max:20',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_current' => 'nullable|boolean',
            'current_semester' => 'nullable|integer|min:1|max:2',
        ]);

        // If marking as current, unmark all others
        if ($validated['is_current'] ?? false) {
            AcademicYear::where('is_current', true)->update(['is_current' => false]);
        }

        $year = AcademicYear::create($validated);
        return response()->json(['message' => 'Academic year created', 'year' => $year], 201);
    }

    public function show(AcademicYear $academicYear)
    {
        return response()->json($academicYear);
    }

    public function update(Request $request, AcademicYear $academicYear)
    {
        $validated = $request->validate([
            'year_code' => 'required|string|max:20|unique:academic_years,year_code,' . $academicYear->id,
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'is_current' => 'nullable|boolean',
            'current_semester' => 'nullable|integer|min:1|max:2',
        ]);

        // If marking as current, unmark all others
        if ($validated['is_current'] ?? false) {
            AcademicYear::where('id', '!=', $academicYear->id)
                        ->where('is_current', true)
                        ->update(['is_current' => false]);
        }

        $academicYear->update($validated);
        return response()->json(['message' => 'Academic year updated', 'year' => $academicYear->fresh()]);
    }

    public function destroy(AcademicYear $academicYear)
    {
        $academicYear->delete();
        return response()->json(['message' => 'Academic year archived']);
    }

    public function restore($id)
    {
        $year = AcademicYear::onlyTrashed()->findOrFail($id);
        $year->restore();
        return response()->json(['message' => 'Academic year restored', 'year' => $year]);
    }
}
