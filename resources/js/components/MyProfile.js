import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';
import { useTheme } from './ThemeProvider';

export default function MyProfile() {
  const { user, setUser } = useAuth();
  const { theme } = useTheme();
  const [profile, setProfile] = useState({ name: '', email: '', photo_url: '' });
  const [pwd, setPwd] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showPwd, setShowPwd] = useState(false);
  const fileInputRef = useRef(null);

  const load = async () => {
    try {
      const res = await axios.get('/api/profile');
      const u = res.data.user || res.data || {};
      setProfile({
        name: u.name || '',
        email: u.email || '',
        photo_url: u.photo_url || '',
      });
    } catch (e) {
      console.error(e);
      showMessage('Failed to load profile', 'error');
    }
  };

  useEffect(() => { load(); }, []);

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const initial = (profile.name || profile.email || 'A').charAt(0).toUpperCase();
  const imgSrc = React.useMemo(() => {
    const u = profile.photo_url || '';
    if (!u) return '';
    if (u.startsWith('blob:')) return u;
    if (u.startsWith('http') || u.startsWith('/')) return u;
    return `/storage/${u}`;
  }, [profile.photo_url]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.put('/api/profile', { name: profile.name, email: profile.email });
      if (res.data?.user) setUser(res.data.user);
      showMessage('Profile updated successfully', 'success');
    } catch (error) {
      console.error(error);
      showMessage(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pwd.password !== pwd.password_confirmation) {
      showMessage('Passwords do not match', 'error');
      return;
    }
    if (pwd.password.length < 8) {
      showMessage('Password must be at least 8 characters', 'error');
      return;
    }
    setLoading(true);
    try {
      await axios.put('/api/profile/password', pwd);
      showMessage('Password updated successfully', 'success');
      setPwd({ current_password: '', password: '', password_confirmation: '' });
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join(', ');
        showMessage(messages, 'error');
      } else {
        showMessage(error.response?.data?.message || 'Failed to update password', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const onPhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      showMessage('Please select an image file', 'error');
      return;
    }
    
    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      showMessage('Image must be less than 2MB', 'error');
      return;
    }
    
    const previous = profile.photo_url;
    const previewUrl = URL.createObjectURL(file);
    setProfile(p => ({ ...p, photo_url: previewUrl }));
    
    const fd = new FormData();
    fd.append('photo', file);
    setLoading(true);
    try {
      const res = await axios.post('/api/profile/photo', fd, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      const url = res.data?.photo_url;
      
      // Update both profile state and auth context
      setProfile(p => ({ ...p, photo_url: url || previous }));
      if (setUser) {
        setUser(u => ({ ...(u || {}), photo_url: url || previous }));
      }
      
      showMessage('Profile photo updated successfully', 'success');
    } catch (error) {
      console.error(error);
      setProfile(p => ({ ...p, photo_url: previous }));
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join(', ');
        showMessage(messages, 'error');
      } else {
        showMessage(error.response?.data?.message || 'Failed to upload photo', 'error');
      }
    } finally {
      setLoading(false);
      URL.revokeObjectURL(previewUrl);
    }
  };

  return (
    <div className="my-profile">
      <div className="my-profile__container">
        {/* Message */}
        {message.text && (
          <div className={`my-profile__message my-profile__message--${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Card layout matching requested format */}
        <div className="my-profile__section">
          <h2 className="my-profile__section-title">My Profile</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 24 }}>
            {/* Left: avatar + upload */}
            <div>
              <div className="my-profile__avatar" style={{ width: 90, height: 90 }}>
                {imgSrc ? (
                  <img src={imgSrc} alt="Profile" />
                ) : (
                  <span className="my-profile__initial" style={{ fontSize: 28 }}>{initial}</span>
                )}
              </div>
              <div style={{ marginTop: 12, fontWeight: 600 }}>Profile Picture</div>
              <div style={{ color: '#64748b', fontSize: 13 }}>Click to upload a new photo</div>

              <div className="my-profile__upload" style={{ marginTop: 8 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={onPhotoChange}
                  className="my-profile__upload-input"
                  disabled={loading}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ background: 'transparent', color: '#2563eb', padding: 0, border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
                  disabled={loading}
                >
                  Choose File
                </button>
              </div>
            </div>

            {/* Right: form fields */}
            <form onSubmit={saveProfile} className="my-profile__form" style={{ maxWidth: 420 }}>
              <div className="my-profile__form-group">
                <label className="my-profile__label">Name</label>
                <input
                  type="text"
                  className="my-profile__input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                />
              </div>

              <div className="my-profile__form-group">
                <label className="my-profile__label">Admin ID</label>
                <input
                  type="text"
                  className="my-profile__input"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  required
                  disabled
                />
              </div>

              <div className="my-profile__form-group">
                <label className="my-profile__label">Role</label>
                <input
                  type="text"
                  className="my-profile__input"
                  value={(user && (user.role || 'Administrator')) || 'Administrator'}
                  disabled
                />
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <button className="btn" type="submit" disabled={loading} style={{ background: '#22c55e', color: '#fff' }}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" className="btn" onClick={() => setShowPwd((s) => !s)} style={{ background: '#2563eb', color: '#fff' }}>
                  Change Password
                </button>
              </div>

              {showPwd && null}
            </form>
          </div>
        </div>
      </div>

      {showPwd && (
        <div className="my-profile__modal-overlay" onClick={() => setShowPwd(false)}>
          <div className="my-profile__modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="my-profile__section-title" style={{ marginBottom: 12 }}>Change Password</h3>
            <form onSubmit={savePassword} className="my-profile__form">
              <div className="my-profile__form-group">
                <label className="my-profile__label">Current Password</label>
                <input
                  type="password"
                  className="my-profile__input"
                  value={pwd.current_password}
                  onChange={(e) => setPwd({ ...pwd, current_password: e.target.value })}
                  required
                />
              </div>

              <div className="my-profile__form-group">
                <label className="my-profile__label">New Password</label>
                <input
                  type="password"
                  className="my-profile__input"
                  value={pwd.password}
                  onChange={(e) => setPwd({ ...pwd, password: e.target.value })}
                  required
                  minLength={8}
                />
                <small className="my-profile__hint">Minimum 8 characters</small>
              </div>

              <div className="my-profile__form-group">
                <label className="my-profile__label">Confirm New Password</label>
                <input
                  type="password"
                  className="my-profile__input"
                  value={pwd.password_confirmation}
                  onChange={(e) => setPwd({ ...pwd, password_confirmation: e.target.value })}
                  required
                  minLength={8}
                />
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn" type="submit" disabled={loading} style={{ background: '#2563eb', color: '#fff' }}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
                <button type="button" className="btn" onClick={() => setShowPwd(false)} style={{ background: '#6b7280', color: '#fff' }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
