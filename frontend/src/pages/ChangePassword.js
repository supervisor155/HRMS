/**
 * pages/ChangePassword.js
 * Modal for changing the current user's own password.
 * Requires the correct current (old) password before allowing change.
 * Uses PasswordInput for strength feedback on new password field.
 *
 * Props:
 *   onClose — function called to dismiss the modal
 */

import React, { useState } from 'react';
import api from '../api';
import PasswordInput from '../components/PasswordInput';

export default function ChangePassword({ onClose }) {
  const [form, setForm]   = useState({ oldPassword: '', newPassword: '' });
  const [msg, setMsg]     = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setMsg({ text: '', type: '' });
    setLoading(true);
    try {
      const r = await api.post('/auth/change-password', form);
      setMsg({ text: r.data.message, type: 'success' });
      // Auto-close after showing success
      setTimeout(onClose, 1500);
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to change password', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal change-pw-modal">
        <h2>🔒 Change Password</h2>

        {msg.text && (
          <div className={msg.type === 'success' ? 'success-msg' : 'error-msg'}>
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full">
              <label>Current Password</label>
              <PasswordInput name="oldPassword" value={form.oldPassword} onChange={set} required />
            </div>
            <div className="form-group full">
              <label>New Password</label>
              <PasswordInput name="newPassword" value={form.newPassword} onChange={set} required />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
