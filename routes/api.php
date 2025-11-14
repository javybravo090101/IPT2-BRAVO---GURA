<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\FacultyController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ReportsController;
use App\Http\Controllers\SystemSettingController;
use App\Http\Controllers\UserProfileController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\CalendarEventController;
use App\Http\Controllers\AcademicYearController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

// Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
//     return $request->user();
// });

// Public profile routes
Route::post('/register', [ProfileController::class, 'store']);
Route::get('/profiles', [ProfileController::class, 'index']);

// Single profile routes for show, update and delete
Route::get('/profiles/{profile}', [ProfileController::class, 'show']);
Route::put('/profiles/{profile}', [ProfileController::class, 'update']);
Route::delete('/profiles/{profile}', [ProfileController::class, 'destroy']);

// Students routes
Route::get('/students', [StudentController::class, 'index']);
Route::post('/students', [StudentController::class, 'store']);
Route::get('/students/{student}', [StudentController::class, 'show']);
Route::put('/students/{student}', [StudentController::class, 'update']);
Route::delete('/students/{student}', [StudentController::class, 'destroy']);
Route::post('/students/{id}/restore', [StudentController::class, 'restore']);

// Faculties routes
Route::get('/faculties', [FacultyController::class, 'index']);
Route::post('/faculties', [FacultyController::class, 'store']);
Route::get('/faculties/{faculty}', [FacultyController::class, 'show']);
Route::put('/faculties/{faculty}', [FacultyController::class, 'update']);
Route::delete('/faculties/{faculty}', [FacultyController::class, 'destroy']);
Route::post('/faculties/{id}/restore', [FacultyController::class, 'restore']);

// Courses routes
Route::get('/courses', [CourseController::class, 'index']);
Route::post('/courses', [CourseController::class, 'store']);
Route::get('/courses/{course}', [CourseController::class, 'show']);
Route::put('/courses/{course}', [CourseController::class, 'update']);
Route::delete('/courses/{course}', [CourseController::class, 'destroy']);
Route::post('/courses/{id}/restore', [CourseController::class, 'restore']);

// Departments routes
Route::get('/departments', [DepartmentController::class, 'index']);
Route::post('/departments', [DepartmentController::class, 'store']);
Route::get('/departments/{department}', [DepartmentController::class, 'show']);
Route::put('/departments/{department}', [DepartmentController::class, 'update']);
Route::delete('/departments/{department}', [DepartmentController::class, 'destroy']);
Route::post('/departments/{id}/restore', [DepartmentController::class, 'restore']);

// Calendar Events routes
Route::get('/calendar-events', [CalendarEventController::class, 'index']);
Route::post('/calendar-events', [CalendarEventController::class, 'store']);
Route::get('/calendar-events/{calendarEvent}', [CalendarEventController::class, 'show']);
Route::put('/calendar-events/{calendarEvent}', [CalendarEventController::class, 'update']);
Route::delete('/calendar-events/{calendarEvent}', [CalendarEventController::class, 'destroy']);
Route::post('/calendar-events/{id}/restore', [CalendarEventController::class, 'restore']);

// Academic Years routes
Route::get('/academic-years', [AcademicYearController::class, 'index']);
Route::post('/academic-years', [AcademicYearController::class, 'store']);
Route::get('/academic-years/{academicYear}', [AcademicYearController::class, 'show']);
Route::put('/academic-years/{academicYear}', [AcademicYearController::class, 'update']);
Route::delete('/academic-years/{academicYear}', [AcademicYearController::class, 'destroy']);
Route::post('/academic-years/{id}/restore', [AcademicYearController::class, 'restore']);

// Auth (Sanctum token based)
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Reports
    Route::get('/reports/summary', [ReportsController::class, 'summary']);
    Route::get('/reports/export/students', [ReportsController::class, 'exportStudents']);
    Route::get('/reports/export/faculties', [ReportsController::class, 'exportFaculties']);
    Route::get('/reports/students/count', [ReportsController::class, 'studentsCount']);
    Route::get('/reports/faculties/count', [ReportsController::class, 'facultiesCount']);

    // System Settings
    Route::get('/settings', [SystemSettingController::class, 'show']);
    Route::put('/settings', [SystemSettingController::class, 'update']);

    // User Profile
    Route::get('/profile', [UserProfileController::class, 'show']);
    Route::put('/profile', [UserProfileController::class, 'update']);
    Route::put('/profile/password', [UserProfileController::class, 'updatePassword']);
    Route::post('/profile/photo', [UserProfileController::class, 'uploadPhoto']);
    Route::delete('/profile/photo', [UserProfileController::class, 'deletePhoto']);
    Route::post('/profile/background', [UserProfileController::class, 'uploadBackground']);
    
    // Activity Logs
    Route::get('/profile/activity-logs', [UserProfileController::class, 'getActivityLogs']);
    Route::delete('/profile/activity-logs/clear', [UserProfileController::class, 'clearOldLogs']);
    
    // Profile Stats & Settings
    Route::get('/profile/stats', [UserProfileController::class, 'getStats']);
    Route::post('/profile/two-factor/toggle', [UserProfileController::class, 'toggleTwoFactor']);
});

Route::middleware('auth:api')->group(function () {
    
});