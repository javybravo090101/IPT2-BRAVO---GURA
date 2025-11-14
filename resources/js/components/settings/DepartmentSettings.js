import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function DepartmentSettings() {
  const [departments, setDepartments] = useState([]);
  const [status, setStatus] = useState('active');
  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState({
    department_code: '',
    department_name: '',
    description: '',
  });

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const params = { status };
      if (q) params.q = q;
      const res = await axios.get('/api/departments', { params });
      setDepartments(res.data);
    } catch (e) {
      console.error('Failed to load departments', e);
      alert('❌ Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setDepartment({
      department_code: '',
      department_name: '',
      description: '',
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`/api/departments/${editingId}`, department);
        alert('✅ Department updated successfully!');
      } else {
        await axios.post('/api/departments', department);
        alert('✅ Department created successfully!');
      }
      resetForm();
      setShowForm(false);
      fetchDepartments();
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert('❌ ' + messages);
      } else if (error.response?.data?.message) {
        alert('❌ ' + error.response.data.message);
      } else {
        alert('❌ Failed to save department');
      }
    }
  };

  const handleEdit = (d) => {
    setEditingId(d.id);
    setDepartment({
      department_code: d.department_code || '',
      department_name: d.department_name || '',
      description: d.description || '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArchive = async (id) => {
    if (!window.confirm('⚠️ Archive this department? Students and faculty linked to this department will need reassignment.')) return;
    try {
      await axios.delete(`/api/departments/${id}`);
      alert('✅ Department archived successfully!');
      fetchDepartments();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to archive department');
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.post(`/api/departments/${id}/restore`);
      alert('✅ Department restored successfully!');
      fetchDepartments();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to restore department');
    }
  };

  useEffect(() => {
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeDepts = departments.filter(d => !d.deleted_at);
  const archivedDepts = departments.filter(d => d.deleted_at);
  const totalStudents = departments.reduce((sum, d) => sum + (d.students_count || 0), 0);
  const totalFaculty = departments.reduce((sum, d) => sum + (d.faculties_count || 0), 0);

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">
          🏢 Department Management
        </h2>
        <p className="settings__subtitle">
          Manage academic departments. Track students and faculty per department.
        </p>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
          <div className="stats-card stats-card--info">
            <div className="stats-card__label">Total Departments</div>
            <div className="stats-card__value">{departments.length}</div>
          </div>
          <div className="stats-card stats-card--success">
            <div className="stats-card__label">Active</div>
            <div className="stats-card__value">{activeDepts.length}</div>
          </div>
          <div className="stats-card">
            <div className="stats-card__label">Total Students</div>
            <div className="stats-card__value">{totalStudents}</div>
          </div>
          <div className="stats-card stats-card--warning">
            <div className="stats-card__label">Total Faculty</div>
            <div className="stats-card__value">{totalFaculty}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="settings__filters">
          <div className="form-grid-3">
            <input 
              placeholder="🔍 Search departments..." 
              value={q} 
              onChange={(e) => setQ(e.target.value)} 
            />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">✅ Active</option>
              <option value="archived">📦 Archived</option>
              <option value="all">📋 All</option>
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn--primary" onClick={fetchDepartments}>🔄 Filter</button>
              <button className="btn btn--ghost" onClick={() => { setQ(''); setStatus('active'); fetchDepartments(); }}>✖ Clear</button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn--success" onClick={() => { resetForm(); setShowForm(!showForm); }}>
              {showForm ? '✖ Close Form' : '➕ Add New Department'}
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel__title">
              {editingId ? '✏️ Edit Department' : '➕ Create New Department'}
            </div>
            <div className="panel__body">
              <form onSubmit={submitForm} className="settings__form">
                <div className="form-grid-2">
                  <div>
                    <label>Department Code *</label>
                    <input 
                      required 
                      placeholder="e.g., CSP" 
                      value={department.department_code} 
                      onChange={(e) => setDepartment({ ...department, department_code: e.target.value.toUpperCase() })} 
                      maxLength={20}
                    />
                    <small style={{ color: '#64748b', fontSize: 12 }}>Unique code (e.g., CSP, BAP, TEP)</small>
                  </div>
                  <div>
                    <label>Department Name *</label>
                    <input 
                      required 
                      placeholder="e.g., Computer Science Program" 
                      value={department.department_name} 
                      onChange={(e) => setDepartment({ ...department, department_name: e.target.value })} 
                    />
                  </div>
                </div>

                <div>
                  <label>Description</label>
                  <textarea 
                    placeholder="Brief description of the department's focus and programs..." 
                    value={department.description} 
                    onChange={(e) => setDepartment({ ...department, description: e.target.value })} 
                    rows={4} 
                  />
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button type="submit" className="btn btn--primary">
                    {editingId ? '💾 Update Department' : '➕ Create Department'}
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

        {/* Departments Table */}
        <div className="panel">
          <div className="panel__title">
            📋 Departments List {status === 'archived' && '(Archived)'}
          </div>
          <div className="panel__body" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading">Loading departments</div>
            ) : departments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">🏢</div>
                <div className="empty-state__title">No departments found</div>
                <div className="empty-state__text">
                  {status === 'archived' 
                    ? 'No archived departments. Archive departments from the active list.'
                    : 'Start by adding your first department using the button above.'}
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Department Name</th>
                    <th>Description</th>
                    <th>Students</th>
                    <th>Faculty</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <strong style={{ 
                          color: '#1976d2', 
                          fontSize: 16,
                          display: 'inline-block',
                          padding: '4px 12px',
                          background: '#e3f2fd',
                          borderRadius: 6
                        }}>
                          {d.department_code}
                        </strong>
                      </td>
                      <td><strong>{d.department_name}</strong></td>
                      <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {d.description || <span style={{ color: '#94a3b8' }}>No description</span>}
                      </td>
                      <td>
                        <span className="badge badge--info">
                          👨‍🎓 {d.students_count || 0}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge--success">
                          👨‍🏫 {d.faculties_count || 0}
                        </span>
                      </td>
                      <td>
                        {status !== 'archived' && (
                          <>
                            <button className="btn btn--sm edit-btn" onClick={() => handleEdit(d)}>✏️ Edit</button>
                            <button className="btn btn--sm delete-btn" onClick={() => handleArchive(d.id)}>📦 Archive</button>
                          </>
                        )}
                        {status === 'archived' && (
                          <button className="btn btn--sm btn--success" onClick={() => handleRestore(d.id)}>↩️ Restore</button>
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
