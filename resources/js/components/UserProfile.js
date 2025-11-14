import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [activityLogs, setActivityLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');

    // Profile Edit State
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        bio: '',
        phone: '',
        address: '',
        date_of_birth: ''
    });

    // Password Change State
    const [passwordData, setPasswordData] = useState({
        current_password: '',
        password: '',
        password_confirmation: ''
    });

    // Photo Upload State
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [backgroundFile, setBackgroundFile] = useState(null);
    const [backgroundPreview, setBackgroundPreview] = useState(null);

    useEffect(() => {
        fetchProfileData();
        fetchActivityLogs();
        fetchStats();
    }, []);

    const fetchProfileData = async () => {
        try {
            const response = await axios.get('/api/profile');
            setUser(response.data.user);
            setStats(response.data.stats);
            setProfileData({
                name: response.data.user.name || '',
                email: response.data.user.email || '',
                bio: response.data.user.bio || '',
                phone: response.data.user.phone || '',
                address: response.data.user.address || '',
                date_of_birth: response.data.user.date_of_birth || ''
            });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching profile:', error);
            setLoading(false);
        }
    };

    const fetchActivityLogs = async () => {
        try {
            const response = await axios.get('/api/profile/activity-logs');
            setActivityLogs(response.data.data || []);
        } catch (error) {
            console.error('Error fetching activity logs:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axios.get('/api/profile/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setErrors({});
        setSuccessMessage('');

        try {
            const response = await axios.put('/api/profile', profileData);
            setUser(response.data.user);
            setSuccessMessage('Profile updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            }
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setErrors({});
        setSuccessMessage('');

        try {
            await axios.put('/api/profile/password', passwordData);
            setSuccessMessage('Password changed successfully!');
            setPasswordData({
                current_password: '',
                password: '',
                password_confirmation: ''
            });
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            if (error.response && error.response.data.errors) {
                setErrors(error.response.data.errors);
            } else {
                setErrors({ password: [error.response?.data?.message || 'Password change failed'] });
            }
        }
    };

    const handlePhotoUpload = async (e) => {
        e.preventDefault();
        if (!photoFile) return;

        const formData = new FormData();
        formData.append('photo', photoFile);

        try {
            const response = await axios.post('/api/profile/photo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser({ ...user, photo_url: response.data.photo_url });
            setPhotoFile(null);
            setPhotoPreview(null);
            setSuccessMessage('Profile photo updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            setErrors({ photo: ['Failed to upload photo'] });
        }
    };

    const handleBackgroundUpload = async (e) => {
        e.preventDefault();
        if (!backgroundFile) return;

        const formData = new FormData();
        formData.append('background', backgroundFile);

        try {
            const response = await axios.post('/api/profile/background', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUser({ ...user, background_url: response.data.background_url });
            setBackgroundFile(null);
            setBackgroundPreview(null);
            setSuccessMessage('Background updated successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            setErrors({ background: ['Failed to upload background'] });
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleBackgroundChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBackgroundFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setBackgroundPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleDeletePhoto = async () => {
        if (!window.confirm('Are you sure you want to delete your profile photo?')) return;

        try {
            await axios.delete('/api/profile/photo');
            setUser({ ...user, photo_url: null });
            setSuccessMessage('Profile photo deleted successfully!');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            setErrors({ photo: ['Failed to delete photo'] });
        }
    };

    const handleLogout = async () => {
        if (!window.confirm('Are you sure you want to logout?')) return;

        try {
            await axios.post('/api/logout');
            localStorage.removeItem('token');
            window.location.href = '/login';
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const toggleTwoFactor = async () => {
        try {
            const response = await axios.post('/api/profile/two-factor/toggle');
            setUser({ ...user, two_factor_enabled: response.data.two_factor_enabled });
            setSuccessMessage(response.data.message);
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            setErrors({ two_factor: ['Failed to toggle two-factor authentication'] });
        }
    };

    const clearOldLogs = async () => {
        if (!window.confirm('This will delete all activity logs except the most recent 100. Continue?')) return;

        try {
            const response = await axios.delete('/api/profile/activity-logs/clear');
            setSuccessMessage(response.data.message);
            fetchActivityLogs();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (error) {
            setErrors({ logs: ['Failed to clear logs'] });
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString();
    };

    const getActionIcon = (action) => {
        const icons = {
            'login': '🔐',
            'logout': '🚪',
            'profile_update': '✏️',
            'password_change': '🔑',
            'photo_upload': '📷',
            'background_upload': '🖼️',
            'photo_delete': '🗑️',
            'two_factor_toggle': '🔒'
        };
        return icons[action] || '📋';
    };

    const getActionColor = (action) => {
        const colors = {
            'login': '#3b82f6',
            'logout': '#ef4444',
            'profile_update': '#10b981',
            'password_change': '#f59e0b',
            'photo_upload': '#8b5cf6',
            'background_upload': '#ec4899',
            'photo_delete': '#ef4444',
            'two_factor_toggle': '#6366f1'
        };
        return colors[action] || '#64748b';
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="user-profile">
            {/* Header with Background */}
            <div className="profile-header" style={{
                backgroundImage: user?.background_url ? `url(${user.background_url})` : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center'
            }}>
                <div className="profile-header-overlay">
                    <div className="profile-header-content">
                        <div className="profile-avatar-section">
                            <div className="profile-avatar">
                                {user?.photo_url ? (
                                    <img src={user.photo_url} alt={user.name} />
                                ) : (
                                    <div className="avatar-placeholder">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <div className="profile-info">
                                <h1>{user?.name}</h1>
                                <p>{user?.email}</p>
                                {user?.bio && <p className="bio">{user.bio}</p>}
                            </div>
                        </div>
                        <button onClick={handleLogout} className="logout-btn">
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Success Message */}
            {successMessage && (
                <div className="alert alert-success">
                    {successMessage}
                </div>
            )}

            {/* Stats Cards */}
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">📊</div>
                        <div className="stat-content">
                            <h3>{stats.total_activities || 0}</h3>
                            <p>Total Activities</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🔐</div>
                        <div className="stat-content">
                            <h3>{stats.logins || 0}</h3>
                            <p>Total Logins</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✏️</div>
                        <div className="stat-content">
                            <h3>{stats.profile_updates || 0}</h3>
                            <p>Profile Updates</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">🔑</div>
                        <div className="stat-content">
                            <h3>{stats.password_changes || 0}</h3>
                            <p>Password Changes</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="profile-tabs">
                <button 
                    className={activeTab === 'profile' ? 'tab-active' : ''}
                    onClick={() => setActiveTab('profile')}
                >
                    Profile Settings
                </button>
                <button 
                    className={activeTab === 'security' ? 'tab-active' : ''}
                    onClick={() => setActiveTab('security')}
                >
                    Security
                </button>
                <button 
                    className={activeTab === 'photos' ? 'tab-active' : ''}
                    onClick={() => setActiveTab('photos')}
                >
                    Photos
                </button>
                <button 
                    className={activeTab === 'activity' ? 'tab-active' : ''}
                    onClick={() => setActiveTab('activity')}
                >
                    Activity Log
                </button>
            </div>

            {/* Tab Content */}
            <div className="profile-content">
                {/* Profile Settings Tab */}
                {activeTab === 'profile' && (
                    <div className="tab-panel">
                        <h2>Profile Information</h2>
                        <form onSubmit={handleProfileUpdate} className="profile-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        className={errors.name ? 'error' : ''}
                                    />
                                    {errors.name && <span className="error-text">{errors.name[0]}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                        className={errors.email ? 'error' : ''}
                                    />
                                    {errors.email && <span className="error-text">{errors.email[0]}</span>}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        type="tel"
                                        value={profileData.phone}
                                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Date of Birth</label>
                                    <input
                                        type="date"
                                        value={profileData.date_of_birth}
                                        onChange={(e) => setProfileData({ ...profileData, date_of_birth: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Address</label>
                                <input
                                    type="text"
                                    value={profileData.address}
                                    onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Bio</label>
                                <textarea
                                    value={profileData.bio}
                                    onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                                    rows="4"
                                    placeholder="Tell us about yourself..."
                                />
                            </div>

                            <button type="submit" className="btn-primary">
                                Update Profile
                            </button>
                        </form>
                    </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                    <div className="tab-panel">
                        <h2>Change Password</h2>
                        <form onSubmit={handlePasswordChange} className="profile-form">
                            <div className="form-group">
                                <label>Current Password</label>
                                <input
                                    type="password"
                                    value={passwordData.current_password}
                                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                    className={errors.current_password ? 'error' : ''}
                                />
                                {errors.current_password && <span className="error-text">{errors.current_password[0]}</span>}
                            </div>

                            <div className="form-group">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.password}
                                    onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                                    className={errors.password ? 'error' : ''}
                                />
                                {errors.password && <span className="error-text">{errors.password[0]}</span>}
                            </div>

                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordData.password_confirmation}
                                    onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                                />
                            </div>

                            <button type="submit" className="btn-primary">
                                Change Password
                            </button>
                        </form>

                        <div className="security-options">
                            <h3>Additional Security</h3>
                            <div className="security-item">
                                <div>
                                    <h4>Two-Factor Authentication</h4>
                                    <p>Add an extra layer of security to your account</p>
                                </div>
                                <button 
                                    onClick={toggleTwoFactor}
                                    className={user?.two_factor_enabled ? 'btn-danger' : 'btn-success'}
                                >
                                    {user?.two_factor_enabled ? 'Disable' : 'Enable'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Photos Tab */}
                {activeTab === 'photos' && (
                    <div className="tab-panel">
                        <div className="photos-grid">
                            {/* Profile Photo */}
                            <div className="photo-section">
                                <h2>Profile Photo</h2>
                                <div className="photo-upload-area">
                                    {photoPreview || user?.photo_url ? (
                                        <img src={photoPreview || user?.photo_url} alt="Profile" className="photo-preview" />
                                    ) : (
                                        <div className="photo-placeholder">No photo</div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoChange}
                                    id="photo-upload"
                                    style={{ display: 'none' }}
                                />
                                <div className="photo-actions">
                                    <label htmlFor="photo-upload" className="btn-secondary">
                                        Choose Photo
                                    </label>
                                    {photoFile && (
                                        <button onClick={handlePhotoUpload} className="btn-primary">
                                            Upload
                                        </button>
                                    )}
                                    {user?.photo_url && (
                                        <button onClick={handleDeletePhoto} className="btn-danger">
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Background Photo */}
                            <div className="photo-section">
                                <h2>Background Image</h2>
                                <div className="photo-upload-area background">
                                    {backgroundPreview || user?.background_url ? (
                                        <img src={backgroundPreview || user?.background_url} alt="Background" className="photo-preview" />
                                    ) : (
                                        <div className="photo-placeholder">No background</div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleBackgroundChange}
                                    id="background-upload"
                                    style={{ display: 'none' }}
                                />
                                <div className="photo-actions">
                                    <label htmlFor="background-upload" className="btn-secondary">
                                        Choose Background
                                    </label>
                                    {backgroundFile && (
                                        <button onClick={handleBackgroundUpload} className="btn-primary">
                                            Upload
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Activity Log Tab */}
                {activeTab === 'activity' && (
                    <div className="tab-panel">
                        <div className="activity-header">
                            <h2>Activity Log</h2>
                            <button onClick={clearOldLogs} className="btn-secondary">
                                Clear Old Logs
                            </button>
                        </div>

                        <div className="activity-list">
                            {activityLogs.length === 0 ? (
                                <p className="no-activities">No activities recorded yet</p>
                            ) : (
                                activityLogs.map((log) => (
                                    <div key={log.id} className="activity-item">
                                        <div 
                                            className="activity-icon" 
                                            style={{ backgroundColor: getActionColor(log.action) }}
                                        >
                                            {getActionIcon(log.action)}
                                        </div>
                                        <div className="activity-content">
                                            <h4>{log.action.replace(/_/g, ' ').toUpperCase()}</h4>
                                            <p>{log.description || 'No description'}</p>
                                            <div className="activity-meta">
                                                <span>📅 {formatDate(log.created_at)}</span>
                                                <span>📍 {log.ip_address}</span>
                                                <span>🌐 {log.browser || 'Unknown Browser'}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserProfile;
