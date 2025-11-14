import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('/api/login', { email, password });
      const { token, user } = res.data;
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setToken(token);
      setUser(user);
      navigate(from, { replace: true });
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert(messages);
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__topbar" />

      <div className="auth__content">
        <div className="auth__card">
          <h2 className="auth__title">Welcome to Father Saturnino Urios University</h2>
          <p className="auth__subtitle">Log in to continue.</p>

          <form onSubmit={submit} className="auth__form">
            <label className="auth__label">Email</label>
            <input className="auth__input" type="email" placeholder="admin@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />

            <label className="auth__label">Password</label>
            <input className="auth__input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />

            <div className="auth__actions">
              <label className="auth__checkbox"><input type="checkbox" /> <span>Forgot password?</span></label>
            </div>

            <button className="auth__btn" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Log in'}</button>
          </form>
        </div>

        <div className="auth__image">
          <img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop" alt="Campus" />
        </div>
      </div>

      <footer className="auth__footer">
        <div className="auth__footer-inner">
          <div className="auth__brand">FSUU</div>
          <div className="auth__links">
            <div className="auth__links-title">CUSTOMER SERVICE</div>
            <a href="#">About Us</a>
            <a href="#">Contact</a>
            <a href="#">News</a>
            <a href="#">FAQ's</a>
          </div>
          <div className="auth__subscribe">
            <div className="auth__links-title">STAY UP TO DATE</div>
            <div className="auth__subscribe-row">
              <input placeholder="Enter your email" />
              <button>SUBMIT</button>
            </div>
          </div>
        </div>
        <div className="auth__legal">Terms&nbsp;&nbsp;&nbsp;Privacy&nbsp;&nbsp;&nbsp;Cookies</div>
      </footer>
    </div>
  );
}
