import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Settings() {
  const [form, setForm] = useState({
    school_name: '',
    current_school_year: '',
    current_semester: '',
    contact_email: '',
  });
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/settings');
      const s = res.data || {};
      setForm({
        school_name: s.school_name || '',
        current_school_year: s.current_school_year || '',
        current_semester: s.current_semester ?? '',
        contact_email: s.contact_email || '',
      });
    } catch (e) {
      console.error(e);
      alert('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        current_semester: form.current_semester === '' ? null : Number(form.current_semester)
      };
      await axios.put('/api/settings', payload);
      alert('Settings saved');
    } catch (error) {
      console.error(error);
      if (error.response?.data?.errors) {
        const messages = Object.values(error.response.data.errors).flat().join('\n');
        alert(messages);
      } else if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert('Save failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings">
      <div className="container">
        <h2 className="settings__title">System Settings</h2>
        <form onSubmit={save} className="settings__form">
          <label>School Name</label>
          <input value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} />

          <label>Current School Year</label>
          <input placeholder="2024-2025" value={form.current_school_year} onChange={(e) => setForm({ ...form, current_school_year: e.target.value })} />

          <label>Current Semester</label>
          <select value={form.current_semester} onChange={(e) => setForm({ ...form, current_semester: e.target.value })}>
            <option value="">Select...</option>
            <option value="1">1st</option>
            <option value="2">2nd</option>
          </select>

          <label>Contact Email</label>
          <input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} />

          <div className="settings__actions">
            <button className="btn btn--primary" type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save Settings'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
