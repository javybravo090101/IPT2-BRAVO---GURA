import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AcademicYearSettings() {
  const [years, setYears] = useState([]);
  const [status, setStatus] = useState('active');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [year, setYear] = useState({
    year_code: '',
    start_date: '',
    end_date: '',
    is_current: false,
    current_semester: '',
  });

  const fetchYears = async () => {
    setLoading(true);
    try {
      const params = { status };
      const res = await axios.get('/api/academic-years', { params });
      setYears(res.data);
    } catch (e) {
      console.error('Failed to load academic years', e);
      alert('❌ Failed to load academic years');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setYear({
      year_code: '',
      start_date: '',
      end_date: '',
      is_current: false,
      current_semester: '',
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...year,
        current_semester: year.current_semester === '' ? null : Number(year.current_semester),
      };
      if (editingId) {
        await axios.put(`/api/academic-years/${editingId}`, payload);
        alert('✅ Academic year updated successfully!');
      } else {
        await axios.post('/api/academic-years', payload);
        alert('✅ Academic year created successfully!');
      }
      resetForm();
      setShowForm(false);
      fetchYears();
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert('❌ ' + messages);
      } else if (error.response?.data?.message) {
        alert('❌ ' + error.response.data.message);
      } else {
        alert('❌ Failed to save academic year');
      }
    }
  };

  const handleEdit = (y) => {
    setEditingId(y.id);
    setYear({
      year_code: y.year_code || '',
      start_date: y.start_date || '',
      end_date: y.end_date || '',
      is_current: y.is_current || false,
      current_semester: y.current_semester ?? '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArchive = async (id) => {
    if (!window.confirm('⚠️ Archive this academic year?')) return;
    try {
      await axios.delete(`/api/academic-years/${id}`);
      alert('✅ Academic year archived successfully!');
      fetchYears();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to archive academic year');
    }
  };

  const handleRestore = async (id) => {
    try {
      await axios.post(`/api/academic-years/${id}/restore`);
      alert('✅ Academic year restored successfully!');
      fetchYears();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to restore academic year');
    }
  };

  const handleSetCurrent = async (id) => {
    if (!window.confirm('⭐ Set this as the current academic year?')) return;
    try {
      const targetYear = years.find(y => y.id === id);
      await axios.put(`/api/academic-years/${id}`, {
        ...targetYear,
        is_current: true,
      });
      alert('✅ Academic year set as current!');
      fetchYears();
    } catch (e) {
      console.error(e);
      alert('❌ Failed to set current year');
    }
  };

  useEffect(() => {
    fetchYears();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentYear = years.find(y => y.is_current && !y.deleted_at);
  const activeYears = years.filter(y => !y.deleted_at);

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">
          📆 Academic Year Management
        </h2>
        <p className="settings__subtitle">
          Manage academic years and semesters. Mark the current active year for system-wide reference.
        </p>

        {/* Current Year Highlight */}
        {currentYear && (
          <div style={{ 
            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', 
            borderRadius: 12, 
            padding: 24, 
            marginBottom: 24,
            color: '#fff',
            boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <span style={{ fontSize: 32 }}>⭐</span>
              <div>
                <div style={{ fontSize: 14, opacity: 0.9 }}>Current Academic Year</div>
                <div style={{ fontSize: 28, fontWeight: 'bold' }}>{currentYear.year_code}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 16 }}>
              <div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>Start Date</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{currentYear.start_date}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>End Date</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>{currentYear.end_date}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>Current Semester</div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>
                  {currentYear.current_semester ? `${currentYear.current_semester}${currentYear.current_semester === 1 ? 'st' : 'nd'} Semester` : 'Not set'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
          <div className="stats-card stats-card--info">
            <div className="stats-card__label">Total Years</div>
            <div className="stats-card__value">{years.length}</div>
          </div>
          <div className="stats-card stats-card--success">
            <div className="stats-card__label">Active Years</div>
            <div className="stats-card__value">{activeYears.length}</div>
          </div>
          <div className="stats-card">
            <div className="stats-card__label">Current Year</div>
            <div className="stats-card__value">{currentYear ? '✓' : '✗'}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="settings__filters">
          <div className="form-grid-2">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="active">✅ Active</option>
              <option value="archived">📦 Archived</option>
              <option value="all">📋 All</option>
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn--primary" onClick={fetchYears}>🔄 Refresh</button>
              <button className="btn btn--ghost" onClick={() => setStatus('active')}>✖ Clear</button>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn--success" onClick={() => { resetForm(); setShowForm(!showForm); }}>
              {showForm ? '✖ Close Form' : '➕ Add New Academic Year'}
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="panel" style={{ marginBottom: 24 }}>
            <div className="panel__title">
              {editingId ? '✏️ Edit Academic Year' : '➕ Create New Academic Year'}
            </div>
            <div className="panel__body">
              <form onSubmit={submitForm} className="settings__form">
                <div>
                  <label>Year Code *</label>
                  <input 
                    required 
                    placeholder="e.g., 2024-2025" 
                    value={year.year_code} 
                    onChange={(e) => setYear({ ...year, year_code: e.target.value })} 
                  />
                  <small style={{ color: '#64748b', fontSize: 12 }}>Format: YYYY-YYYY</small>
                </div>

                <div className="form-grid-2">
                  <div>
                    <label>Start Date *</label>
                    <input 
                      required 
                      type="date" 
                      value={year.start_date} 
                      onChange={(e) => setYear({ ...year, start_date: e.target.value })} 
                    />
                  </div>
                  <div>
                    <label>End Date *</label>
                    <input 
                      required 
                      type="date" 
                      value={year.end_date} 
                      onChange={(e) => setYear({ ...year, end_date: e.target.value })} 
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div>
                    <label>Current Semester</label>
                    <select value={year.current_semester} onChange={(e) => setYear({ ...year, current_semester: e.target.value })}>
                      <option value="">Not set</option>
                      <option value="1">1st Semester</option>
                      <option value="2">2nd Semester</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', paddingTop: 28 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', margin: 0 }}>
                      <input 
                        type="checkbox" 
                        checked={year.is_current} 
                        onChange={(e) => setYear({ ...year, is_current: e.target.checked })} 
                        style={{ width: 18, height: 18 }}
                      />
                      <span>⭐ Mark as current academic year</span>
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                  <button type="submit" className="btn btn--primary">
                    {editingId ? '💾 Update Year' : '➕ Create Year'}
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

        {/* Academic Years List */}
        <div className="panel">
          <div className="panel__title">
            📋 Academic Years {status === 'archived' && '(Archived)'}
          </div>
          <div className="panel__body" style={{ padding: 0 }}>
            {loading ? (
              <div className="loading">Loading academic years</div>
            ) : years.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">📆</div>
                <div className="empty-state__title">No academic years found</div>
                <div className="empty-state__text">
                  {status === 'archived' 
                    ? 'No archived academic years.'
                    : 'Start by adding your first academic year using the button above.'}
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Year Code</th>
                    <th>Date Range</th>
                    <th>Current Semester</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {years.map((y) => (
                    <tr 
                      key={y.id} 
                      style={{ 
                        background: y.is_current ? 'linear-gradient(90deg, #e3f2fd 0%, #ffffff 100%)' : 'transparent',
                        borderLeft: y.is_current ? '4px solid #1976d2' : 'none'
                      }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {y.is_current && <span style={{ fontSize: 20 }}>⭐</span>}
                          <div>
                            <strong style={{ fontSize: 16 }}>{y.year_code}</strong>
                            {y.is_current && (
                              <div style={{ fontSize: 11, color: '#1976d2', fontWeight: 600, marginTop: 2 }}>
                                CURRENT YEAR
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span>{y.start_date}</span>
                          <span style={{ fontSize: 12, color: '#64748b' }}>to {y.end_date}</span>
                        </div>
                      </td>
                      <td>
                        {y.current_semester ? (
                          <span className="badge badge--info">
                            {y.current_semester === 1 ? '1st Semester' : '2nd Semester'}
                          </span>
                        ) : (
                          <span style={{ color: '#94a3b8' }}>Not set</span>
                        )}
                      </td>
                      <td>
                        {y.is_current ? (
                          <span className="badge badge--success">
                            ✓ Active
                          </span>
                        ) : (
                          <span className="badge badge--neutral">
                            Inactive
                          </span>
                        )}
                      </td>
                      <td>
                        {status !== 'archived' && (
                          <>
                            <button className="btn btn--sm edit-btn" onClick={() => handleEdit(y)}>✏️ Edit</button>
                            {!y.is_current && (
                              <button className="btn btn--sm btn--success" onClick={() => handleSetCurrent(y.id)}>
                                ⭐ Set Current
                              </button>
                            )}
                            <button className="btn btn--sm delete-btn" onClick={() => handleArchive(y.id)}>📦 Archive</button>
                          </>
                        )}
                        {status === 'archived' && (
                          <button className="btn btn--sm btn--success" onClick={() => handleRestore(y.id)}>↩️ Restore</button>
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
