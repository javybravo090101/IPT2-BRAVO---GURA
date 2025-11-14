import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

export default function Reports() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [settings, setSettings] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [studentCount, setStudentCount] = useState(null);
  const [facultyCount, setFacultyCount] = useState(null);

  const fetchCourses = async () => {
    try {
      const res = await axios.get('/api/courses', { params: { status: 'active' } });
      setCourses(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error('Failed to load courses', e);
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

  const fetchSettings = async () => {
    try {
      const res = await axios.get('/api/settings');
      setSettings(res.data ?? null);
    } catch (e) {
      console.error('Failed to load settings', e);
    }
  };

  useEffect(() => { 
    fetchCourses();
    fetchDepartments();
    fetchSettings();
  }, []);

  // Build last 6 months keys and labels
  const months = useMemo(() => {
    const arr = [];
    const base = new Date();
    base.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(base.getFullYear(), base.getMonth() - i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const label = dt.toLocaleString('default', { month: 'short' });
      arr.push({ key, label });
    }
    return arr;
  }, []);

  const seriesFrom = (items) => {
    const map = new Map(months.map(m => [m.key, 0]));
    (items || []).forEach((it) => {
      const key = (it.created_at || '').slice(0, 7);
      if (map.has(key)) map.set(key, (map.get(key) || 0) + 1);
    });
    return months.map(m => map.get(m.key) || 0);
  };

  const coursesSeries = useMemo(() => seriesFrom(courses), [courses, months]);
  const departmentsSeries = useMemo(() => seriesFrom(departments), [departments, months]);

  const semesterLabel = useMemo(() => {
    const n = settings?.current_semester;
    if (!n) return 'All Semesters';
    return n === 1 ? 'First Semester' : 'Second Semester';
  }, [settings]);

  const yearLabel = settings?.current_school_year || 'All Years';

  const buildCommonParams = () => {
    const params = new URLSearchParams();
    if (settings?.current_school_year) {
      params.append('school_year', settings.current_school_year);
    }
    if (settings?.current_semester) {
      params.append('semester', settings.current_semester);
    }
    return params;
  };

  const handleExportStudents = async () => {
    try {
      const params = buildCommonParams();
      if (selectedCourse) {
        params.append('course', selectedCourse);
      }
      const qs = params.toString();
      const res = await axios.get(`/api/reports/export/students${qs ? `?${qs}` : ''}` , {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error('Failed to export students report', e);
      alert('Failed to export students report');
    }
  };

  const handleExportFaculties = async () => {
    try {
      const params = buildCommonParams();
      if (selectedDepartment) {
        params.append('department', selectedDepartment);
      }
      const qs = params.toString();
      const res = await axios.get(`/api/reports/export/faculties${qs ? `?${qs}` : ''}` , {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'faculty_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      console.error('Failed to export faculties report', e);
      alert('Failed to export faculties report');
    }
  };

  const handleGenerateStudentCount = async () => {
    try {
      const params = buildCommonParams();
      if (selectedCourse) {
        params.append('course', selectedCourse);
      }
      const qs = params.toString();
      const res = await axios.get(`/api/reports/students/count${qs ? `?${qs}` : ''}`);
      setStudentCount(res.data?.count ?? 0);
    } catch (e) {
      console.error('Failed to load students count', e);
      alert('Failed to generate students count');
    }
  };

  const handleGenerateFacultyCount = async () => {
    try {
      const params = buildCommonParams();
      if (selectedDepartment) {
        params.append('department', selectedDepartment);
      }
      const qs = params.toString();
      const res = await axios.get(`/api/reports/faculties/count${qs ? `?${qs}` : ''}`);
      setFacultyCount(res.data?.count ?? 0);
    } catch (e) {
      console.error('Failed to load faculties count', e);
      alert('Failed to generate faculties count');
    }
  };

  const Chart = ({ labels, s1, s2 }) => {
    const width = 720;
    const height = 220;
    const padding = { top: 24, right: 36, bottom: 32, left: 40 };
    const innerWidth = width - padding.left - padding.right;
    const innerHeight = height - padding.top - padding.bottom;
    const maxY = Math.max(1, ...s1, ...s2);
    const stepX = labels.length > 1 ? innerWidth / (labels.length - 1) : innerWidth;
    const xPos = (i) => padding.left + (labels.length === 1 ? innerWidth / 2 : i * stepX);
    const yPos = (v) => padding.top + innerHeight - (v / maxY) * innerHeight;
    const points = (data) => data.map((y, i) => `${xPos(i)},${yPos(y)}`).join(' ');
    const line1 = points(s1);
    const line2 = points(s2);
    const areaPoints = (data) => ` ${padding.left},${padding.top + innerHeight} ${points(data)} ${padding.left + innerWidth},${padding.top + innerHeight}`;

    const gridStep = Math.max(1, Math.ceil(maxY / 4));
    const gridLines = [];
    for (let value = 0; value <= maxY; value += gridStep) {
      gridLines.push({ value, y: yPos(value) });
    }

    return (
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Courses and Departments trend chart">
        <defs>
          <linearGradient id="gradCourses" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="gradDepts" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* background */}
        <rect x={padding.left} y={padding.top} width={innerWidth} height={innerHeight} fill="#f8fafc" opacity="0.35" />

        {/* horizontal grid */}
        {gridLines.map((line, idx) => (
          <g key={`grid-${idx}`}>
            <line x1={padding.left} x2={padding.left + innerWidth} y1={line.y} y2={line.y} stroke="#e2e8f0" strokeWidth={line.value === 0 ? 1.2 : 1} />
            <text x={padding.left - 8} y={line.y + 4} fontSize="10" textAnchor="end" fill="#94a3b8">{line.value}</text>
          </g>
        ))}

        {/* areas */}
        <polygon points={areaPoints(s1)} fill="url(#gradCourses)" />
        <polygon points={areaPoints(s2)} fill="url(#gradDepts)" />

        {/* lines */}
        <polyline points={line1} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={line2} fill="none" stroke="#ec4899" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {/* dots */}
        {s1.map((y, i) => (
          <circle key={`c${i}`} cx={xPos(i)} cy={yPos(y)} r="3" fill="#3b82f6" />
        ))}
        {s2.map((y, i) => (
          <circle key={`d${i}`} cx={xPos(i)} cy={yPos(y)} r="3" fill="#ec4899" />
        ))}

        {/* x labels */}
        {labels.map((l, i) => (
          <text
            key={`x${i}`}
            x={xPos(i)}
            y={padding.top + innerHeight + 18}
            fontSize="11"
            textAnchor="middle"
            fill="#64748b"
          >
            {l}
          </text>
        ))}
      </svg>
    );
  };

  return (
    <div className="reports">
      <div className="container">
        <div className="reports__header">
          <div className="reports__badge">🗒️</div>
          <div>
            <div className="reports__title">Reports</div>
            <div className="reports__subtitle">Generate filtered reports for students & faculty</div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Courses & Departments Overview</div>
            <div className="chart-meta">
              <span>{semesterLabel}</span>
              <span className="dot">•</span>
              <span>{yearLabel}</span>
            </div>
          </div>
          <div className="chart-value">{courses?.length ?? 0}</div>
          <div className="chart-subtitle">Total Courses Enrolled</div>
          <Chart labels={months.map((m) => m.label)} s1={coursesSeries} s2={departmentsSeries} />
          <div className="chart-legend">
            <span className="legend-item"><span className="legend-dot" style={{ background: '#3b82f6' }} /> Courses</span>
            <span className="legend-item"><span className="legend-dot" style={{ background: '#ec4899' }} /> Departments</span>
          </div>
        </div>

        <div className="reports-filters">
          <div className="reports-filters__section">
            <h3 className="reports-filters__title">Student Reports</h3>
            <div className="reports-filters__row">
              <label className="reports-filters__label">Filter by Course</label>
              <select
                className="reports-filters__select"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.code || c.course_code || c.name}>
                    {c.name || c.code || c.course_code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn reports-filters__button"
                onClick={handleGenerateStudentCount}
              >
                Generate
              </button>
              <button
                type="button"
                className="btn btn--primary reports-filters__button"
                onClick={handleExportStudents}
              >
                Export Students CSV
              </button>
              {studentCount !== null && (
                <span className="reports-filters__result">Total Students: {studentCount}</span>
              )}
            </div>
          </div>

          <div className="reports-filters__section">
            <h3 className="reports-filters__title">Faculty Reports</h3>
            <div className="reports-filters__row">
              <label className="reports-filters__label">Filter by Department</label>
              <select
                className="reports-filters__select"
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.department_code}>
                    {d.department_name} ({d.department_code})
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn reports-filters__button"
                onClick={handleGenerateFacultyCount}
              >
                Generate
              </button>
              <button
                type="button"
                className="btn btn--primary reports-filters__button"
                onClick={handleExportFaculties}
              >
                Export Faculties CSV
              </button>
              {facultyCount !== null && (
                <span className="reports-filters__result">Total Faculty: {facultyCount}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
