import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function CalendarSettings() {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('active');
  const [q, setQ] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [event, setEvent] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    event_type: 'general',
    school_year: '',
    semester: '',
  });

  const eventTypes = [
    { value: 'general', label: 'General', icon: '📋', color: '#1976d2' },
    { value: 'enrollment', label: 'Enrollment', icon: '📝', color: '#42a5f5' },
    { value: 'exam', label: 'Exam', icon: '📄', color: '#1565c0' },
    { value: 'holiday', label: 'Holiday', icon: '🎉', color: '#0288d1' },
    { value: 'meeting', label: 'Meeting', icon: '👥', color: '#29b6f6' },
    { value: 'other', label: 'Other', icon: '📌', color: '#0d47a1' },
  ];

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = { status };
      if (q) params.q = q;
      if (eventTypeFilter) params.event_type = eventTypeFilter;
      const res = await axios.get('/api/calendar-events', { params });
      setEvents(res.data);
    } catch (e) {
      console.error('Failed to load events', e);
      alert('❌ Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setEvent({
      title: '',
      description: '',
      start_date: '',
      end_date: '',
      event_type: 'general',
      school_year: '',
      semester: '',
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...event,
        semester: event.semester === '' ? null : Number(event.semester),
      };
      if (editingId) {
        await axios.put(`/api/calendar-events/${editingId}`, payload);
        alert('✅ Event updated successfully!');
      } else {
        await axios.post('/api/calendar-events', payload);
        alert('✅ Event created successfully!');
      }
      resetForm();
      setShowForm(false);
      fetchEvents();
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert('❌ ' + messages);
      } else if (error.response?.data?.message) {
        alert('❌ ' + error.response.data.message);
      } else {
        alert('❌ Failed to save event');
      }
    }
  };

  const handleEdit = (ev) => {
    setEditingId(ev.id);
    setEvent({
      title: ev.title || '',
      description: ev.description || '',
      start_date: ev.start_date || '',
      end_date: ev.end_date || '',
      event_type: ev.event_type || 'general',
      school_year: ev.school_year || '',
      semester: ev.semester ?? '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArchive = async (id) => {
    if (!window.confirm('⚠️ Archive this event?')) return;
    try {
      await axios.delete(`/api/calendar-events/${id}`);
      alert('✅ Event archived successfully!');
      fetchEvents();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to archive event');
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.post(`/api/calendar-events/${id}/restore`);
      alert('✅ Event restored successfully!');
      fetchEvents();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to restore event');
    }
  };

  useEffect(() => {
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getEventTypeData = (type) => eventTypes.find(t => t.value === type) || eventTypes[0];

  const upcomingEvents = events.filter(e => !e.deleted_at && new Date(e.start_date) >= new Date()).length;
  const pastEvents = events.filter(e => !e.deleted_at && new Date(e.start_date) < new Date()).length;

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">
          📅 Calendar Management
        </h2>
        <p className="settings__subtitle">
          Manage academic calendar events, important dates, and schedules for the institution.
        </p>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
          <div className="stats-card stats-card--info">
            <div className="stats-card__label">Total Events</div>
            <div className="stats-card__value">{events.length}</div>
          </div>
          <div className="stats-card stats-card--success">
            <div className="stats-card__label">Upcoming Events</div>
            <div className="stats-card__value">{upcomingEvents}</div>
          </div>
          <div className="stats-card">
            <div className="stats-card__label">Past Events</div>
            <div className="stats-card__value">{pastEvents}</div>
          </div>
          <div className="stats-card stats-card--warning">
            <div className="stats-card__label">Event Types</div>
            <div className="stats-card__value">{eventTypes.length}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="settings__filters">
          <div className="form-grid-4">
            <input 
              placeholder="🔍 Search events..." 
              value={q} 
              onChange={(e) => setQ(e.target.value)} 
            />
            <select value={eventTypeFilter} onChange={(e) => setEventTypeFilter(e.target.value)}>
              <option value="">All Event Types</option>
              {eventTypes.map((t) => (
                <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
              ))}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">✅ Active</option>
              <option value="archived">📦 Archived</option>
              <option value="all">📋 All</option>
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn--primary" onClick={fetchEvents}>🔄 Filter</button>
              <button className="btn btn--ghost" onClick={() => { setQ(''); setEventTypeFilter(''); setStatus('active'); fetchEvents(); }}>✖ Clear</button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn--success" onClick={() => { resetForm(); setShowForm(!showForm); }}>
              {showForm ? '✖ Close Form' : '➕ Add New Event'}
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel__title">
              {editingId ? '✏️ Edit Event' : '➕ Create New Event'}
            </div>
            <div className="panel__body">
              <form onSubmit={submitForm} className="settings__form">
                <div>
                  <label>Event Title *</label>
                  <input 
                    required 
                    placeholder="e.g., Enrollment Period, Midterm Exams" 
                    value={event.title} 
                    onChange={(e) => setEvent({ ...event, title: e.target.value })} 
                  />
                </div>

                <div>
                  <label>Description</label>
                  <textarea 
                    placeholder="Additional details about this event..." 
                    value={event.description} 
                    onChange={(e) => setEvent({ ...event, description: e.target.value })} 
                    rows={4} 
                  />
                </div>

                <div className="form-grid-2">
                  <div>
                    <label>Start Date *</label>
                    <input 
                      required 
                      type="date" 
                      value={event.start_date} 
                      onChange={(e) => setEvent({ ...event, start_date: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label>End Date (Optional)</label>
                    <input 
                      type="date" 
                      value={event.end_date} 
                      onChange={(e) => setEvent({ ...event, end_date: e.target.value })} 
                    />
                    <small style={{ color: '#64748b', fontSize: 12 }}>Leave blank for single-day events</small>
                  </div>
                </div>

                <div className="form-grid-3">
                  <div>
                    <label>Event Type *</label>
                    <select value={event.event_type} onChange={(e) => setEvent({ ...event, event_type: e.target.value })}>
                      {eventTypes.map((t) => (
                        <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>School Year</label>
                    <input 
                      placeholder="e.g., 2024-2025" 
                      value={event.school_year} 
                      onChange={(e) => setEvent({ ...event, school_year: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label>Semester</label>
                    <select value={event.semester} onChange={(e) => setEvent({ ...event, semester: e.target.value })}>
                      <option value="">Not applicable</option>
                      <option value="1">1st Semester</option>
                      <option value="2">2nd Semester</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button type="submit" className="btn btn--primary">
                    {editingId ? '💾 Update Event' : '➕ Create Event'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn--ghost" 
                    onClick={() => { resetForm(); setShowForm(false); }}
                  >
                    ✖ Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Events List */}
        <div className="panel">
          <div className="panel__title">
            📋 Calendar Events {status === 'archived' && '(Archived)'}
          </div>
          <div className="panel__body" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading">Loading events</div>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📅</div>
                <div className="empty-state__title">No events found</div>
                <div className="empty-state__text">
                  {status === 'archived' 
                    ? 'No archived events. Archive events from the active list.'
                    : q || eventTypeFilter
                      ? 'Try adjusting your filters to find more events.'
                      : 'Start by adding your first calendar event using the button above.'}
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Date Range</th>
                    <th>Type</th>
                    <th>School Year</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => {
                    const typeData = getEventTypeData(ev.event_type);
                    const isUpcoming = new Date(ev.start_date) >= new Date();
                    
                    return (
                      <tr key={ev.id}>
                        <td>
                          <strong>{ev.title}</strong>
                          {ev.description && (
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                              {ev.description.substring(0, 60)}{ev.description.length > 60 ? '...' : ''}
                            </div>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span>{ev.start_date}</span>
                            {ev.end_date && ev.end_date !== ev.start_date && (
                              <span style={{ fontSize: 12, color: '#64748b' }}>to {ev.end_date}</span>
                            )}
                          </div>
                          {!ev.deleted_at && (
                            <span className={`badge ${isUpcoming ? 'badge--success' : 'badge--neutral'}`} style={{ marginTop: 4 }}>
                              {isUpcoming ? '⏰ Upcoming' : '✓ Past'}
                            </span>
                          )}
                        </td>
                        <td>
                          <span 
                            className="badge"
                            style={{ 
                              backgroundColor: typeData.color + '20',
                              color: typeData.color,
                              border: `1px solid ${typeData.color}`,
                            }}
                          >
                            {typeData.icon} {typeData.label}
                          </span>
                        </td>
                        <td>{ev.school_year || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                        <td>
                          {ev.semester ? (
                            <span className="badge badge--info">
                              {ev.semester === 1 ? '1st Sem' : '2nd Sem'}
                            </span>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>-</span>
                          )}
                        </td>
                        <td>
                          {status !== 'archived' && (
                            <>
                              <button className="btn btn--sm edit-btn" onClick={() => handleEdit(ev)}>✏️ Edit</button>
                              <button className="btn btn--sm delete-btn" onClick={() => handleArchive(ev.id)}>📦 Archive</button>
                            </>
                          )}
                          {status === 'archived' && (
                            <button className="btn btn--sm btn--success" onClick={() => handleRestore(ev.id)}>↩️ Restore</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
