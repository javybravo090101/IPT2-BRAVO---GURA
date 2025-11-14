<?php

namespace App\Http\Controllers;

use App\Models\CalendarEvent;
use Illuminate\Http\Request;

class CalendarEventController extends Controller
{
    public function index(Request $request)
    {
        $query = CalendarEvent::query();

        $status = $request->get('status', 'active');
        if ($status === 'archived') {
            $query->onlyTrashed();
        } elseif ($status === 'active') {
            $query->whereNull('deleted_at');
        }

        if ($request->has('q')) {
            $q = $request->get('q');
            $query->where('title', 'like', "%{$q}%");
        }

        if ($request->has('event_type')) {
            $query->where('event_type', $request->get('event_type'));
        }

        if ($request->has('school_year')) {
            $query->where('school_year', $request->get('school_year'));
        }

        $events = $query->orderBy('start_date')->get();
        return response()->json($events);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'event_type' => 'nullable|string|max:50',
            'school_year' => 'nullable|string|max:20',
            'semester' => 'nullable|integer|min:1|max:2',
        ]);

        $event = CalendarEvent::create($validated);
        return response()->json(['message' => 'Event created', 'event' => $event], 201);
    }

    public function show(CalendarEvent $calendarEvent)
    {
        return response()->json($calendarEvent);
    }

    public function update(Request $request, CalendarEvent $calendarEvent)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'event_type' => 'nullable|string|max:50',
            'school_year' => 'nullable|string|max:20',
            'semester' => 'nullable|integer|min:1|max:2',
        ]);

        $calendarEvent->update($validated);
        return response()->json(['message' => 'Event updated', 'event' => $calendarEvent->fresh()]);
    }

    public function destroy(CalendarEvent $calendarEvent)
    {
        $calendarEvent->delete();
        return response()->json(['message' => 'Event archived']);
    }

    public function restore($id)
    {
        $event = CalendarEvent::onlyTrashed()->findOrFail($id);
        $event->restore();
        return response()->json(['message' => 'Event restored', 'event' => $event]);
    }
}
