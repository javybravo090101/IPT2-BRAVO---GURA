import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function CourseSettings() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState('active');
  const [q, setQ] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState({
    course_code: '',
    course_name: '',
    description: '',
    department_code: '',
    units: 3,
  });

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = { status };
      if (q) params.q = q;
      if (departmentFilter) params.department = departmentFilter;
      const res = await axios.get('/api/courses', { params });
      setCourses(res.data);
    } catch (e) {
      console.error('Failed to load courses', e);
      alert('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await axios.get('/api/departments', { params: { status: 'active' } });
      setDepartments(res.data);
    } catch (e) {
      console.error('Failed to load departments', e);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setCourse({
      course_code: '',
      course_name: '',
      description: '',
      department_code: '',
      units: 3,
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...course,
        units: course.units === '' ? 3 : Number(course.units),
      };
      if (editingId) {
        await axios.put(`/api/courses/${editingId}`, payload);
        alert('Course updated successfully!');
      } else {
        await axios.post('/api/courses', payload);
        alert('Course created successfully!');
      }
      resetForm();
      setShowForm(false);
      fetchCourses();
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert(messages);
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to save course');
      }
    }
  };

  const handleEdit = (c) => {
    setEditingId(c.id);
    setCourse({
      course_code: c.course_code || '',
      course_name: c.course_name || '',
      description: c.description || '',
      department_code: c.department_code || '',
      units: c.units ?? 3,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this course? It can be restored later from Archive Settings.')) return;
    try {
      await axios.delete(`/api/courses/${id}`);
      alert('Course archived successfully!');
      fetchCourses();
    } catch (e) {
      console.error(e);
      alert('Failed to archive course');
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.post(`/api/courses/${id}/restore`);
      alert('Course restored successfully!');
      fetchCourses();
    } catch (e) {
      console.error(e);
      alert('Failed to restore course');
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCourses = courses.filter(c => !c.deleted_at);
  const archivedCourses = courses.filter(c => c.deleted_at);

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">
          Course Management
        </h2>
        <p className="settings__subtitle">
          Create and manage academic courses. Assign courses to departments and configure course details.
        </p>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
          <div className="stats-card">
            <div className="stats-card__label">Total Courses</div>
            <div className="stats-card__value">{courses.length}</div>
          </div>
          <div className="stats-card stats-card--success">
            <div className="stats-card__label">Active Courses</div>
            <div className="stats-card__value">{activeCourses.length}</div>
          </div>
          <div className="stats-card stats-card--warning">
            <div className="stats-card__label">Archived</div>
            <div className="stats-card__value">{archivedCourses.length}</div>
          </div>
          <div className="stats-card stats-card--info">
            <div className="stats-card__label">Departments</div>
            <div className="stats-card__value">{departments.length}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="settings__filters">
          <div className="form-grid-4">
            <input 
              placeholder="Search courses..." 
              value={q} 
              onChange={(e) => setQ(e.target.value)} 
            />
            <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.department_code}>{d.department_code} - {d.department_name}</option>
              ))}
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
              <option value="all">All</option>
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn--primary" onClick={fetchCourses}>Filter</button>
              <button className="btn btn--ghost" onClick={() => { setQ(''); setDepartmentFilter(''); setStatus('active'); fetchCourses(); }}>Clear</button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn--success" onClick={() => { resetForm(); setShowForm(!showForm); }}>
              {showForm ? 'Close Form' : 'Add New Course'}
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel__title">
              {editingId ? 'Edit Course' : 'Create New Course'}
            </div>
            <div className="panel__body">
              <form onSubmit={submitForm} className="settings__form">
                <div className="form-grid-2">
                  <div>
                    <label>Course Code *</label>
                    <input 
                      required 
                      placeholder="e.g., CS101" 
                      value={course.course_code} 
                      onChange={(e) => setCourse({ ...course, course_code: e.target.value.toUpperCase() })} 
                    />
                  </div>
                  <div>
                    <label>Course Name *</label>
                    <input 
                      required 
                      placeholder="e.g., Introduction to Computer Science" 
                      value={course.course_name} 
                      onChange={(e) => setCourse({ ...course, course_name: e.target.value })} 
                    />
                  </div>
                </div>

                <div>
                  <label>Description</label>
                  <textarea 
                    placeholder="Brief description of the course..." 
                    value={course.description} 
                    onChange={(e) => setCourse({ ...course, description: e.target.value })} 
                    rows={3} 
                  />
                </div>

                <div className="form-grid-2">
                  <div>
                    <label>Department</label>
                    <select value={course.department_code} onChange={(e) => setCourse({ ...course, department_code: e.target.value })}>
                      <option value="">Select Department (optional)</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.department_code}>{d.department_code} - {d.department_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label>Units</label>
                    <input 
                      type="number" 
                      placeholder="Credits/Units" 
                      min="1" 
                      max="10" 
                      value={course.units} 
                      onChange={(e) => setCourse({ ...course, units: e.target.value })} 
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button type="submit" className="btn btn--primary">
                    {editingId ? 'Update Course' : 'Create Course'}
                  </button>
                  <button 
                    type="button" 
                    className="btn btn--ghost" 
                    onClick={() => { resetForm(); setShowForm(false); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Courses Table */}
        <div className="panel">
          <div className="panel__title">
            Courses List {status === 'archived' && '(Archived)'}
          </div>
          <div className="panel__body" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading">Loading courses</div>
            ) : courses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">COURSES</div>
                <div className="empty-state__title">No courses found</div>
                <div className="empty-state__text">
                  {status === 'archived' 
                    ? 'No archived courses. Archive courses from the active list.'
                    : 'Start by adding your first course using the button above.'}
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Course Name</th>
                    <th>Department</th>
                    <th>Units</th>
                    <th>Description</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td><strong style={{ color: '#1976d2' }}>{c.course_code}</strong></td>
                      <td>{c.course_name}</td>
                      <td>
                        {c.department_code ? (
                          <span className="badge badge--info">{c.department_code}</span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>-</span>
                        )}
                      </td>
                      <td>
                        <span className="badge badge--info">{c.units} {c.units === 1 ? 'unit' : 'units'}</span>
                      </td>
                      <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.description || <span style={{ color: '#94a3b8' }}>No description</span>}
                      </td>
                      <td>
                        {status !== 'archived' && (
                          <>
                            <button className="btn btn--sm edit-btn" onClick={() => handleEdit(c)}>Edit</button>
                            <button className="btn btn--sm delete-btn" onClick={() => handleArchive(c.id)}>Archive</button>
                          </>
                        )}
                        {status === 'archived' && (
                          <button className="btn btn--sm btn--success" onClick={() => handleRestore(c.id)}>Restore</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
