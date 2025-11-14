import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ArchiveSettings() {
  const [activeTab, setActiveTab] = useState('students');
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [events, setEvents] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchArchived = async () => {
    setLoading(true);
    try {
      const [studentsRes, facultiesRes, coursesRes, deptRes, eventsRes, yearsRes] = await Promise.all([
        axios.get('/api/students', { params: { status: 'archived' } }),
        axios.get('/api/faculties', { params: { status: 'archived' } }),
        axios.get('/api/courses', { params: { status: 'archived' } }),
        axios.get('/api/departments', { params: { status: 'archived' } }),
        axios.get('/api/calendar-events', { params: { status: 'archived' } }),
        axios.get('/api/academic-years', { params: { status: 'archived' } }),
      ]);
      setStudents(studentsRes.data.data || studentsRes.data);
      setFaculties(facultiesRes.data.data || facultiesRes.data);
      setCourses(coursesRes.data);
      setDepartments(deptRes.data);
      setEvents(eventsRes.data);
      setAcademicYears(yearsRes.data);
    } catch (e) {
      console.error('Failed to load archived items', e);
      alert('❌ Failed to load archived items');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (type, id, name) => {
    if (!window.confirm(`↩️ Restore "${name}"?`)) return;
    try {
      await axios.post(`/api/${type}/${id}/restore`);
      alert('✅ Item restored successfully!');
      fetchArchived();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to restore item');
    }
  };

  useEffect(() => {
    fetchArchived();
  }, []);

  const tabs = [
    { key: 'students', label: 'Students', icon: '👨‍🎓', count: students.length, color: '#3b82f6' },
    { key: 'faculties', label: 'Faculty', icon: '👨‍🏫', count: faculties.length, color: '#10b981' },
    { key: 'courses', label: 'Courses', icon: '📚', count: courses.length, color: '#8b5cf6' },
    { key: 'departments', label: 'Departments', icon: '🏢', count: departments.length, color: '#f59e0b' },
    { key: 'events', label: 'Events', icon: '📅', count: events.length, color: '#ec4899' },
    { key: 'years', label: 'Academic Years', icon: '📆', count: academicYears.length, color: '#6366f1' },
  ];

  const totalArchived = students.length + faculties.length + courses.length + departments.length + events.length + academicYears.length;

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">
          🗃️ Archive Management
        </h2>
        <p className="settings__subtitle">
          Archived items are soft-deleted and can be restored at any time. Click restore to bring them back to active status.
        </p>

        {/* Stats Card */}
        <div style={{ marginBottom: 24 }}>
          <div className="stats-card stats-card--warning">
            <div className="stats-card__label">Total Archived Items</div>
            <div className="stats-card__value">{totalArchived}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={activeTab === tab.key ? 'tab tab--active' : 'tab'}
              onClick={() => setActiveTab(tab.key)}
              style={{
                borderLeftColor: activeTab === tab.key ? tab.color : 'transparent',
              }}
            >
              <span style={{ fontSize: 18 }}>{tab.icon}</span>
              <span>{tab.label}</span>
              <span className="badge badge--neutral" style={{ marginLeft: 8 }}>{tab.count}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="panel">
          <div className="panel__title">
            {tabs.find(t => t.key === activeTab)?.icon} Archived {tabs.find(t => t.key === activeTab)?.label}
          </div>
          <div className="panel__body" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading">Loading archived items</div>
            ) : (
              <>
                {activeTab === 'students' && (
                  students.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">👨‍🎓</div>
                      <div className="empty-state__title">No archived students</div>
                      <div className="empty-state__text">Students will appear here when archived from the Students module.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Student #</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Year Level</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((s) => (
                          <tr key={s.id}>
                            <td><span className="badge badge--neutral">{s.student_number}</span></td>
                            <td><strong>{s.first_name} {s.last_name}</strong></td>
                            <td>{s.email}</td>
                            <td>{s.department || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td>{s.year_level || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('students', s.id, `${s.first_name} ${s.last_name}`)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {activeTab === 'faculties' && (
                  faculties.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">👨‍🏫</div>
                      <div className="empty-state__title">No archived faculty</div>
                      <div className="empty-state__text">Faculty members will appear here when archived from the Faculty module.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Faculty #</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {faculties.map((f) => (
                          <tr key={f.id}>
                            <td><span className="badge badge--neutral">{f.faculty_number}</span></td>
                            <td><strong>{f.first_name} {f.last_name}</strong></td>
                            <td>{f.email}</td>
                            <td>{f.department || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('faculties', f.id, `${f.first_name} ${f.last_name}`)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {activeTab === 'courses' && (
                  courses.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">📚</div>
                      <div className="empty-state__title">No archived courses</div>
                      <div className="empty-state__text">Courses will appear here when archived from the Course Settings.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Code</th>
                          <th>Course Name</th>
                          <th>Department</th>
                          <th>Units</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courses.map((c) => (
                          <tr key={c.id}>
                            <td><span className="badge badge--info">{c.course_code}</span></td>
                            <td><strong>{c.course_name}</strong></td>
                            <td>{c.department_code || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td>{c.units}</td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('courses', c.id, c.course_name)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {activeTab === 'departments' && (
                  departments.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">🏢</div>
                      <div className="empty-state__title">No archived departments</div>
                      <div className="empty-state__text">Departments will appear here when archived from Department Settings.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Code</th>
                          <th>Department Name</th>
                          <th>Description</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departments.map((d) => (
                          <tr key={d.id}>
                            <td><span className="badge badge--warning">{d.department_code}</span></td>
                            <td><strong>{d.department_name}</strong></td>
                            <td style={{ maxWidth: 300 }}>{d.description || <span style={{ color: '#94a3b8' }}>No description</span>}</td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('departments', d.id, d.department_name)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {activeTab === 'events' && (
                  events.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">📅</div>
                      <div className="empty-state__title">No archived events</div>
                      <div className="empty-state__text">Calendar events will appear here when archived from Calendar Settings.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Type</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {events.map((e) => (
                          <tr key={e.id}>
                            <td><strong>{e.title}</strong></td>
                            <td>{e.start_date}</td>
                            <td>{e.end_date || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td><span className="badge badge--info">{e.event_type}</span></td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('calendar-events', e.id, e.title)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}

                {activeTab === 'years' && (
                  academicYears.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state__icon">📆</div>
                      <div className="empty-state__title">No archived academic years</div>
                      <div className="empty-state__text">Academic years will appear here when archived from Academic Year Settings.</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>Year Code</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Current Semester</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {academicYears.map((y) => (
                          <tr key={y.id}>
                            <td><span className="badge badge--success">{y.year_code}</span></td>
                            <td>{y.start_date}</td>
                            <td>{y.end_date}</td>
                            <td>{y.current_semester || <span style={{ color: '#94a3b8' }}>-</span>}</td>
                            <td>
                              <button className="btn btn--sm btn--success" onClick={() => handleRestore('academic-years', y.id, y.year_code)}>
                                ↩️ Restore
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

