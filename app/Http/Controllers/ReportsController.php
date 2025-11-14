<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use App\Models\Student;
use App\Models\Faculty;

class ReportsController extends Controller
{
    public function summary(Request $request)
    {
        $sy = $request->query('school_year');
        $sem = $request->query('semester');

        $studentsActive = Student::query();
        $studentsArchived = Student::onlyTrashed();
        if ($sy) { $studentsActive->where('school_year', $sy); $studentsArchived->where('school_year', $sy); }
        if ($sem) { $studentsActive->where('semester', (int)$sem); $studentsArchived->where('semester', (int)$sem); }

        $facultiesActive = Faculty::query();
        $facultiesArchived = Faculty::onlyTrashed();
        if ($sy) { $facultiesActive->where('school_year', $sy); $facultiesArchived->where('school_year', $sy); }
        if ($sem) { $facultiesActive->where('semester', (int)$sem); $facultiesArchived->where('semester', (int)$sem); }

        $studentsByDept = Student::query()
            ->when($sy, fn($q)=>$q->where('school_year', $sy))
            ->when($sem, fn($q)=>$q->where('semester', (int)$sem))
            ->select('department', DB::raw('COUNT(*) as count'))
            ->whereNotNull('department')
            ->groupBy('department')
            ->orderBy('department')
            ->get();

        $studentsByCourse = Student::query()
            ->when($sy, fn($q)=>$q->where('school_year', $sy))
            ->when($sem, fn($q)=>$q->where('semester', (int)$sem))
            ->when(Schema::hasColumn('students', 'course_code'), function ($q) {
                return $q->whereNotNull('course_code');
            })
            ->select('course_code', DB::raw('COUNT(*) as count'))
            ->groupBy('course_code')
            ->orderBy('course_code')
            ->get();

        $studentsByYear = Student::query()
            ->when($sy, fn($q)=>$q->where('school_year', $sy))
            ->when($sem, fn($q)=>$q->where('semester', (int)$sem))
            ->select('year_level', DB::raw('COUNT(*) as count'))
            ->groupBy('year_level')
            ->orderBy('year_level')
            ->get();

        $facultiesByDept = Faculty::query()
            ->when($sy, fn($q)=>$q->where('school_year', $sy))
            ->when($sem, fn($q)=>$q->where('semester', (int)$sem))
            ->select('department', DB::raw('COUNT(*) as count'))
            ->whereNotNull('department')
            ->groupBy('department')
            ->orderBy('department')
            ->get();

        return response()->json([
            'filters' => [ 'school_year' => $sy, 'semester' => $sem ],
            'students' => [
                'total' => $studentsActive->count(),
                'archived' => $studentsArchived->count(),
                'by_department' => $studentsByDept,
                'by_year_level' => $studentsByYear,
                'by_course' => $studentsByCourse,
            ],
            'faculties' => [
                'total' => $facultiesActive->count(),
                'archived' => $facultiesArchived->count(),
                'by_department' => $facultiesByDept,
            ],
        ]);
    }

    public function exportStudents(Request $request)
    {
        $sy = $request->query('school_year');
        $sem = $request->query('semester');
        $dept = $request->query('department');
        $course = $request->query('course');

        $query = Student::query()
            ->when($sy, fn($q) => $q->where('school_year', $sy))
            ->when($sem, fn($q) => $q->where('semester', (int) $sem))
            ->when($dept, fn($q) => $q->where('department', $dept));

        if ($course && Schema::hasColumn('students', 'course_code')) {
            $query->where('course_code', $course);
        }

        $columns = ['id','student_number','first_name','last_name','email','year_level','school_year','semester','department','address','created_at'];

        return response()->streamDownload(function () use ($query, $columns) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $columns);
            $query->orderBy('id')->chunk(500, function ($rows) use ($handle, $columns) {
                foreach ($rows as $row) {
                    $out = [];
                    foreach ($columns as $col) {
                        $out[] = $row->{$col} ?? '';
                    }
                    fputcsv($handle, $out);
                }
            });
            fclose($handle);
        }, 'students_report.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    public function exportFaculties(Request $request)
    {
        $sy = $request->query('school_year');
        $sem = $request->query('semester');
        $dept = $request->query('department');

        $query = Faculty::query()
            ->when($sy, fn($q) => $q->where('school_year', $sy))
            ->when($sem, fn($q) => $q->where('semester', (int) $sem))
            ->when($dept, fn($q) => $q->where('department', $dept));

        $columns = ['id','faculty_number','first_name','last_name','email','department','school_year','semester','created_at'];

        return response()->streamDownload(function () use ($query, $columns) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, $columns);
            $query->orderBy('id')->chunk(500, function ($rows) use ($handle, $columns) {
                foreach ($rows as $row) {
                    $out = [];
                    foreach ($columns as $col) {
                        $out[] = $row->{$col} ?? '';
                    }
                    fputcsv($handle, $out);
                }
            });
            fclose($handle);
        }, 'faculty_report.csv', [
            'Content-Type' => 'text/csv',
        ]);
    }

    public function studentsCount(Request $request)
    {
        $sy = $request->query('school_year');
        $sem = $request->query('semester');
        $course = $request->query('course');

        $query = Student::query()
            ->when($sy, fn($q) => $q->where('school_year', $sy))
            ->when($sem, fn($q) => $q->where('semester', (int) $sem));

        if ($course && Schema::hasColumn('students', 'course_code')) {
            $query->where('course_code', $course);
        }

        return response()->json([
            'count' => $query->count(),
        ]);
    }

    public function facultiesCount(Request $request)
    {
        $sy = $request->query('school_year');
        $sem = $request->query('semester');
        $dept = $request->query('department');

        $query = Faculty::query()
            ->when($sy, fn($q) => $q->where('school_year', $sy))
            ->when($sem, fn($q) => $q->where('semester', (int) $sem))
            ->when($dept, fn($q) => $q->where('department', $dept));

        return response()->json([
            'count' => $query->count(),
        ]);
    }
}
