import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function StudentsList() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('active'); // active | archived | all
  const [q, setQ] = useState('');
  const [schoolYear, setSchoolYear] = useState(''); // e.g., 2024-2025
  const [semester, setSemester] = useState(''); // 1 or 2
  const [yearLevel, setYearLevel] = useState('');
  const [department, setDepartment] = useState('');
  const [courseCode, setCourseCode] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [student, setStudent] = useState({
    student_number: '',
    first_name: '',
    last_name: '',
    email: '',
    year_level: '',
    school_year: '',
    semester: '',
    department: '',
    course_code: '',
    address: '',
  });

  const perPage = 10;

  const fetchStudents = async (p = 1) => {
    setLoading(true);
    try {
      const params = {
        page: p,
        per_page: perPage,
        status,
      };
      if (q) params.q = q;
      if (schoolYear) params.school_year = schoolYear;
      if (semester) params.semester = semester;
      if (yearLevel) params.year_level = yearLevel;
      if (department) params.department = department;
      if (courseCode) params.course_code = courseCode;

      const res = await axios.get(`/api/students`, { params });
      const data = res.data;
      setStudents(data.data || []);
      setPage(data.current_page || 1);
      setLastPage(data.last_page || 1);
    } catch (e) {
      console.error('Failed to load students', e);
      alert('Failed to load students');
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

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses', { params: { status: 'active' } });
      setCourses(res.data);
    } catch (e) {
      console.error('Failed to load courses', e);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setStudent({
      student_number: '',
      first_name: '',
      last_name: '',
      email: '',
      year_level: '',
      school_year: '',
      semester: '',
      department: '',
      course_code: '',
      address: '',
    });
  };

  const submitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...student,
        year_level: student.year_level === '' ? null : Number(student.year_level),
        semester: student.semester === '' ? null : Number(student.semester),
      };
      if (editingId) {
        await axios.put(`/api/students/${editingId}`, payload);
        alert('Student updated');
      } else {
        await axios.post(`/api/students`, payload);
        alert('Student created');
      }
      resetForm();
      setShowForm(false);
      fetchStudents(page);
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

  const handleEdit = (s) => {
    setEditingId(s.id);
    setStudent({
      student_number: s.student_number || '',
      first_name: s.first_name || '',
      last_name: s.last_name || '',
      email: s.email || '',
      year_level: s.year_level ?? '',
      school_year: s.school_year || '',
      semester: s.semester ?? '',
      department: s.department || '',
      course_code: s.course_code || '',
      address: s.address || '',
    });
    setShowForm(true);
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Archive this student?')) return;
    await axios.delete(`/api/students/${id}`);
    fetchStudents(page);
  };

  const handleRestore = async (id) => {
    await axios.post(`/api/students/${id}/restore`);
    fetchStudents(page);
  };

  useEffect(() => {
    fetchStudents(1);
    fetchDepartments();
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="list-page list-page--students">
      <div className="container">
        <h2 className="list-page__title">Students</h2>

        <div className="list-page__filters" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 12 }}>
          <input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
          <input placeholder="School Year (e.g., 2024-2025)" value={schoolYear} onChange={(e) => setSchoolYear(e.target.value)} />
          <select value={semester} onChange={(e) => setSemester(e.target.value)}>
            <option value="">Semester</option>
            <option value="1">1st</option>
            <option value="2">2nd</option>
          </select>
          <select value={yearLevel} onChange={(e) => setYearLevel(e.target.value)}>
            <option value="">Year Level</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
          <select value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.department_code}>{d.department_code}</option>
            ))}
          </select>
          <select value={courseCode} onChange={(e) => setCourseCode(e.target.value)}>
            <option value="">Course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.course_code}>{c.course_code}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All</option>
          </select>
          <div className="list-page__actions" style={{ gridColumn: 'span 7' }}>
            <button className="btn btn--primary" onClick={() => fetchStudents(1)}>Filter</button>
            <button className="btn btn--ghost" style={{ marginLeft: 8 }} onClick={() => { setQ(''); setSchoolYear(''); setSemester(''); setYearLevel(''); setDepartment(''); setCourseCode(''); setStatus('active'); fetchStudents(1); }}>Clear</button>
            <button className="btn btn--primary" style={{ marginLeft: 8 }} onClick={() => { resetForm(); setShowForm(true); }}>Add Student</button>
          </div>
        </div>

        {showForm && (
          <form className="list-page__form" onSubmit={submitForm} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
            <input placeholder="Student No." value={student.student_number} onChange={(e) => setStudent({ ...student, student_number: e.target.value })} />
            <input placeholder="First Name" value={student.first_name} onChange={(e) => setStudent({ ...student, first_name: e.target.value })} />
            <input placeholder="Last Name" value={student.last_name} onChange={(e) => setStudent({ ...student, last_name: e.target.value })} />
            <input placeholder="Email" value={student.email} onChange={(e) => setStudent({ ...student, email: e.target.value })} />
            <select value={student.department} onChange={(e) => setStudent({ ...student, department: e.target.value })}>
              <option value="">Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.department_code}>{d.department_code} - {d.department_name}</option>
              ))}
            </select>
            <select value={student.course_code} onChange={(e) => setStudent({ ...student, course_code: e.target.value })}>
              <option value="">Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.course_code}>{c.course_code} - {c.course_name}</option>
              ))}
            </select>
            <input placeholder="Address" value={student.address} onChange={(e) => setStudent({ ...student, address: e.target.value })} />
            <select value={student.year_level} onChange={(e) => setStudent({ ...student, year_level: e.target.value })}>
              <option value="">Year Level</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
            </select>
            <input placeholder="School Year" value={student.school_year} onChange={(e) => setStudent({ ...student, school_year: e.target.value })} />
            <select value={student.semester} onChange={(e) => setStudent({ ...student, semester: e.target.value })}>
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
                  <th>Student No.</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>SY</th>
                  <th>Sem</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.student_number || '-'}</td>
                    <td>{s.first_name} {s.last_name}</td>
                    <td>{s.email || '-'}</td>
                    <td>{s.department || '-'}</td>
                    <td>{(courses.find((c) => c.course_code === s.course_code)?.course_name) || s.course_code || '-'}</td>
                    <td>{s.year_level || '-'}</td>
                    <td>{s.school_year || '-'}</td>
                    <td>{s.semester || '-'}</td>
                    <td>
                      {s.deleted_at ? (
                        <button className="btn btn--primary btn--sm" onClick={() => handleRestore(s.id)}>Restore</button>
                      ) : (
                        <>
                          <button className="btn btn--ghost btn--sm" onClick={() => handleEdit(s)}>Edit</button>
                          <button className="btn btn--danger btn--sm" style={{ marginLeft: 6 }} onClick={() => handleArchive(s.id)}>Archive</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 12 }}>
              <button disabled={page <= 1} onClick={() => fetchStudents(page - 1)}>Prev</button>
              <span style={{ margin: '0 8px' }}>Page {page} of {lastPage}</span>
              <button disabled={page >= lastPage} onClick={() => fetchStudents(page + 1)}>Next</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
