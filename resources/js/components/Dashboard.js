import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [extra, setExtra] = useState({ courses: 0, departments: 0, settings: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchAll = async () => {
      setLoading(true);
      setError('');
      try {
        const [summaryRes, coursesRes, departmentsRes, settingsRes] = await Promise.all([
          axios.get('/api/reports/summary'),
          axios.get('/api/courses', { params: { status: 'active' } }),
          axios.get('/api/departments', { params: { status: 'active' } }),
          axios.get('/api/settings'),
        ]);

        if (isMounted) {
          setSummary(summaryRes.data);
          setExtra({
            courses: Array.isArray(coursesRes.data) ? coursesRes.data.length : 0,
            departments: Array.isArray(departmentsRes.data) ? departmentsRes.data.length : 0,
            settings: settingsRes.data ?? null,
          });
        }
      } catch (err) {
        console.error('Failed to load dashboard data', err);
        if (isMounted) setError('Unable to load dashboard data.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAll();

    return () => { isMounted = false; };
  }, []);

  const tiles = useMemo(() => {
    const studentsTotal = summary?.students?.total ?? 0;
    const facultyTotal = summary?.faculties?.total ?? 0;
    const coursesTotal = extra.courses ?? 0;
    const departmentsTotal = extra.departments ?? 0;
    const academicYear = extra.settings?.current_school_year ?? '—';
    const semesterNum = extra.settings?.current_semester ?? null;
    const semesterLabel = semesterNum ? (semesterNum === 1 ? '1st Semester' : '2nd Semester') : '—';
    const schoolName = extra.settings?.school_name ?? '—';
    const contactEmail = extra.settings?.contact_email ?? '—';

    return [
      { key: 'students', value: studentsTotal, label: 'Total Students', tone: 'indigo', icon: '👨‍🎓' },
      { key: 'faculty', value: facultyTotal, label: 'Total Faculty', tone: 'green', icon: '🎓' },
      { key: 'courses', value: coursesTotal, label: 'Total Courses', tone: 'amber', icon: '📚' },
      { key: 'departments', value: departmentsTotal, label: 'Departments', tone: 'violet', icon: '🧮' },
      { key: 'year', value: academicYear, label: 'Academic Year', tone: 'slate', icon: '🗓️' },
      { key: 'semester', value: semesterLabel, label: 'Current Semester', tone: 'slate', icon: '📅' },
      { key: 'school', value: schoolName, label: 'School Name', tone: 'slate', icon: '🏫' },
      { key: 'email', value: contactEmail, label: 'Contact Email', tone: 'mint', icon: '✉️' },
    ];
  }, [summary, extra]);

  return (
    <div className="dashboard">
      <div className="container">
        <div className="overview">
          <div className="overview__header">
            <div className="overview__badge">🛡️</div>
            <div>
              <div className="overview__title">Welcome to Admin Portal</div>
              <div className="overview__subtitle">System overview</div>
            </div>
          </div>

          {error && (
            <div className="dashboard__alert" role="alert" style={{ marginTop: 12 }}>
              {error}
            </div>
          )}

          <div className="overview__grid">
            {tiles.map((t) => {
              const Container = t.to ? Link : 'div';
              const props = t.to ? { to: t.to } : {};
              return (
                <Container key={t.key} className={`tile tile--${t.tone}`} {...props}>
                  <div className="tile__icon" aria-hidden>{t.icon}</div>
                  <div className="tile__value">{loading ? '—' : t.value}</div>
                  <div className="tile__label">{t.label}</div>
                </Container>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
