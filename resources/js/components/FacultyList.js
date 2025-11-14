import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function FacultyList() {
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('active'); // active | archived | all
  const [q, setQ] = useState('');
  const [schoolYear, setSchoolYear] = useState('');
  const [semester, setSemester] = useState('');
  const [department, setDepartment] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [faculty, setFaculty] = useState({
    faculty_number: '',
    first_name: '',
    last_name: '',
    email: '',
    department: '',
    address: '',
    school_year: '',
    semester: '',
  });

  const perPage = 10;

  const fetchFaculties = async (p = 1) => {
    setLoading(true);
    try {
      const params = { page: p, per_page: perPage, status };
      if (q) params.q = q;
      if (schoolYear) params.school_year = schoolYear;
      if (semester) params.semester = semester;
      if (department) params.department = department;

      const res = await axios.get(`/api/faculties`, { params });
      const data = res.data;
      setFaculties(data.data || []);
      setPage(data.current_page || 1);
      setLastPage(data.last_page || 1);
    } catch (e) {
      console.error('Failed to load faculties', e);
      alert('Failed to load faculties');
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
    setFaculty({
      faculty_number: '',
      first_name: '',
      last_name: '',
      email: '',
      department: '',
      address: '',
      school_year: '',
      semester: '',
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...faculty, semester: faculty.semester === '' ? null : Number(faculty.semester) };
      if (editingId) {
        await axios.put(`/api/faculties/${editingId}`, payload);
        alert('Faculty updated');
      } else {
        await axios.post(`/api/faculties`, payload);
        alert('Faculty created');
      }
      resetForm();
      setShowForm(false);
      fetchFaculties(page);
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert(messages);
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to save');
      }
    }
  };

  const handleEdit = (f) => {
    setEditingId(f.id);
    setFaculty({
      faculty_number: f.faculty_number || '',
      first_name: f.first_name || '',
      last_name: f.last_name || '',
      email: f.email || '',
      department: f.department || '',
      address: f.address || '',
      school_year: f.school_year || '',
      semester: f.semester ?? '',
    });
    setShowForm(true);
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this faculty?')) return;
    await axios.delete(`/api/faculties/${id}`);
    fetchFaculties(page);
  };

  const handleRestore = async (id) => {
    await axios.post(`/api/faculties/${id}/restore`);
    fetchFaculties(page);
  };

  useEffect(() => {
    fetchFaculties(1);
    fetchDepartments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="list-page list-page--faculty">
      <div className="container">
        <h2 className="list-page__title">Faculty</h2>

        <div className="list-page__filters" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 12 }}>
          <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
          <input placeholder="School Year (e.g., 2024-2025)" value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)} />
          <select value={semester} onChange={(e) => setSemester(e.target.value)}>
            <option value="">Semester</option>
            <option value="1">1st</option>
            <option value="2">2nd</option>
          </select>
          <select value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.department_code}>{d.department_code}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All</option>
          </select>
          <div className="list-page__actions" style={{ gridColumn: 'span 5' }}>
            <button className="btn btn--primary" onClick={() => fetchFaculties(1)}>Filter</button>
            <button className="btn btn--ghost" style={{ marginLeft: 8 }} onClick={() => { setQ(''); setSchoolYear(''); setSemester(''); setDepartment(''); setStatus('active'); fetchFaculties(1); }}>Clear</button>
            <button className="btn btn--primary" style={{ marginLeft: 8 }} onClick={() => { resetForm(); setShowForm(true); }}>Add Faculty</button>
          </div>
        </div>

        {showForm && (
          <form className="list-page__form" onSubmit={submitForm} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
            <input placeholder="Faculty No." value={faculty.faculty_number} onChange={(e) => setFaculty({ ...faculty, faculty_number: e.target.value })} />
            <input placeholder="First Name" value={faculty.first_name} onChange={(e) => setFaculty({ ...faculty, first_name: e.target.value })} />
            <input placeholder="Last Name" value={faculty.last_name} onChange={(e) => setFaculty({ ...faculty, last_name: e.target.value })} />
            <input placeholder="Email" value={faculty.email} onChange={(e) => setFaculty({ ...faculty, email: e.target.value })} />
            <select value={faculty.department} onChange={(e) => setFaculty({ ...faculty, department: e.target.value })}>
              <option value="">Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.department_code}>{d.department_code} - {d.department_name}</option>
              ))}
            </select>
            <input placeholder="Address" value={faculty.address} onChange={(e) => setFaculty({ ...faculty, address: e.target.value })} />
            <input placeholder="School Year" value={faculty.school_year} onChange={(e) => setFaculty({ ...faculty, school_year: e.target.value })} />
            <select value={faculty.semester} onChange={(e) => setFaculty({ ...faculty, semester: e.target.value })}>
              <option value="">Semester</option>
              <option value="1">1st</option>
              <option value="2">2nd</option>
            </select>
            <div className="list-page__form-actions" style={{ gridColumn: 'span 4' }}>
              <button className="btn btn--primary" type="submit">{editingId ? 'Update' : 'Save'}</button>
              <button className="btn btn--ghost" type="button" style={{ marginLeft: 8 }} onClick={() => { setShowForm(false); resetForm(); }}>Cancel</button>
            </div>
          </form>
        )}

        {loading ? (
          <div>Loading...</div>
        ) : (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Faculty No.</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>SY</th>
                  <th>Sem</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculties.map((f) => (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td>{f.faculty_number || '-'}</td>
                    <td>{f.first_name} {f.last_name}</td>
                    <td>{f.email || '-'}</td>
                    <td>{f.department || '-'}</td>
                    <td>{f.school_year || '-'}</td>
                    <td>{f.semester || '-'}</td>
                    <td>
                      {f.deleted_at ? (
                        <button className="btn btn--primary btn--sm" onClick={() => handleRestore(f.id)}>Restore</button>
                      ) : (
                        <>
                          <button className="btn btn--ghost btn--sm" onClick={() => handleEdit(f)}>Edit</button>
                          <button className="btn btn--danger btn--sm" style={{ marginLeft: 6 }} onClick={() => handleArchive(f.id)}>Archive</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 12 }}>
              <button disabled={page <= 1} onClick={() => fetchFaculties(page - 1)}>Prev</button>
              <span style={{ margin: '0 8px' }}>Page {page} of {lastPage}</span>
              <button disabled={page >= lastPage} onClick={() => fetchFaculties(page + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
