import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from './AuthProvider';

export default function NavBar() {
  const { user, setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const logout = async () => {
    try {
      await axios.post('/api/logout');
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    navigate('/login', { replace: true });
  };

  const linkClass = ({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`;

  return (
    <aside className="sidebar layout__sidebar">
      <div className="sidebar__brand">
        <Link to="/" className="sidebar__brand-link">FSUU Admin</Link>
      </div>

      <nav className="sidebar__nav">
        <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/students" className={linkClass}>Students</NavLink>
        <NavLink to="/faculty" className={linkClass}>Faculty</NavLink>
        <NavLink to="/reports" className={linkClass}>Reports</NavLink>

        <div className={`sidebar__group ${settingsOpen ? 'is-open' : ''}`}>
          <button
            type="button"
            className="sidebar__link sidebar__toggle"
            onClick={() => setSettingsOpen((open) => !open)}
            aria-expanded={settingsOpen}
          >
            <span>Settings</span>
            <span className={`sidebar__caret ${settingsOpen ? 'is-open' : ''}`} aria-hidden>▾</span>
          </button>
          <div className="sidebar__submenu" role="group">
            <NavLink to="/settings/course" className={linkClass} onClick={() => setSettingsOpen(false)}>Course</NavLink>
            <NavLink to="/settings/department" className={linkClass} onClick={() => setSettingsOpen(false)}>Department</NavLink>
            <NavLink to="/settings/archive" className={linkClass} onClick={() => setSettingsOpen(false)}>Archive</NavLink>
            <NavLink to="/settings/calendar" className={linkClass} onClick={() => setSettingsOpen(false)}>Calendar</NavLink>
            <NavLink to="/settings/academic-year" className={linkClass} onClick={() => setSettingsOpen(false)}>Academic Year</NavLink>
          </div>
        </div>
      </nav>

      <div className="sidebar__footer">
        {user ? (
          <div className={`sidebar__profile ${profileOpen ? 'is-open' : ''}`}>
            <button
              type="button"
              className="sidebar__profile-toggle"
              onClick={() => setProfileOpen((open) => !open)}
              title={user.name || user.email}
              aria-expanded={profileOpen}
            >
              <span className="sidebar__avatar">
                {user.photo_url ? (
                  <img src={user.photo_url} alt={user.name} className="sidebar__avatar-img" />
                ) : (
                  <span className="sidebar__avatar-text">
                    {(user.name || user.email || 'A').charAt(0).toUpperCase()}
                  </span>
                )}
              </span>
              <span className="sidebar__profile-info">
                <span className="sidebar__profile-name">{user.name || user.email}</span>
                <span className="sidebar__profile-meta">View profile</span>
              </span>
              <span className={`sidebar__caret ${profileOpen ? 'is-open' : ''}`} aria-hidden>▾</span>
            </button>
            <div className="sidebar__menu" role="menu">
              <Link className="sidebar__menu-item" to="/my-profile" onClick={() => setProfileOpen(false)}>My Profile</Link>
              <button type="button" className="sidebar__menu-item sidebar__menu-item--btn" onClick={logout}>Logout</button>
            </div>
          </div>
        ) : (
          <Link to="/login" className="sidebar__link sidebar__link--cta">Login</Link>
        )}
      </div>
    </aside>
  );
}
