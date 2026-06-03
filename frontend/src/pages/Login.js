/**
 * pages/Login.js
 * Authentication page with three tabs:
 *   1. Sign In      — username + password login
 *   2. Forgot       — enter username to get a reset token
 *   3. Reset        — enter token + new password to reset
 *
 * After successful login the AuthContext redirects to /employees.
 * Password reset is token-based (token shown on screen for local use).
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  /* tab: 'login' | 'forgot' | 'reset' */
  const [tab, setTab]       = useState('login');
  const [form, setForm]     = useState({ username: '', password: '' });
  const [forgot, setForgot] = useState({ username: '' });
  const [reset, setReset]   = useState({ token: '', newPassword: '' });
  const [msg, setMsg]       = useState({ text: '', type: '' }); // type: 'error' | 'success'
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type = 'error') => setMsg({ text, type });
  const clearMsg = () => setMsg({ text: '', type: '' });

  /* ── Sign In ── */
  const handleLogin = async e => {
    e.preventDefault(); clearMsg(); setLoading(true);
    try {
      await login(form.username, form.password);
    } catch (err) {
      showMsg(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  /* ── Forgot Password ── */
  const handleForgot = async e => {
    e.preventDefault(); clearMsg(); setLoading(true);
    try {
      const r = await api.post('/auth/forgot-password', { username: forgot.username });
      showMsg(
        `Reset token: ${r.data.token} — copy it, then use the Reset tab.`,
        'success'
      );
    } catch (err) {
      showMsg(err.response?.data?.message || 'Request failed');
    } finally { setLoading(false); }
  };

  /* ── Reset Password ── */
  const handleReset = async e => {
    e.preventDefault(); clearMsg(); setLoading(true);
    try {
      const r = await api.post('/auth/reset-password', reset);
      showMsg(r.data.message, 'success');
      setTimeout(() => { setTab('login'); clearMsg(); }, 2000);
    } catch (err) {
      showMsg(err.response?.data?.message || 'Reset failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>HRMS</h1>
        <p className="subtitle">D&amp;F Enterprise Ltd — Human Resource Management</p>

        {/* Tab switcher */}
        <div className="login-tabs">
          <button className={`login-tab ${tab === 'login'  ? 'active' : ''}`} onClick={() => { setTab('login');  clearMsg(); }}>Sign In</button>
          <button className={`login-tab ${tab === 'forgot' ? 'active' : ''}`} onClick={() => { setTab('forgot'); clearMsg(); }}>Forgot</button>
          <button className={`login-tab ${tab === 'reset'  ? 'active' : ''}`} onClick={() => { setTab('reset');  clearMsg(); }}>Reset</button>
        </div>

        {/* Feedback message */}
        {msg.text && (
          <div className={msg.type === 'success' ? 'success-msg' : 'error-msg'}>
            {msg.text}
          </div>
        )}

        {/* ── Sign In form ── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Username</label>
              <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required autoFocus />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>Password</label>
              <PasswordInput
                name="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {/* ── Forgot Password form ── */}
        {tab === 'forgot' && (
          <form onSubmit={handleForgot}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>Enter your Username</label>
              <input value={forgot.username} onChange={e => setForgot({ username: e.target.value })} required autoFocus placeholder="Your username" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Generating...' : 'Get Reset Token'}
            </button>
          </form>
        )}

        {/* ── Reset Password form ── */}
        {tab === 'reset' && (
          <form onSubmit={handleReset}>
            <div className="form-group">
              <label>Reset Token</label>
              <input value={reset.token} onChange={e => setReset({ ...reset, token: e.target.value })} required placeholder="Paste token here" />
            </div>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label>New Password</label>
              <PasswordInput
                name="newPassword"
                value={reset.newPassword}
                onChange={e => setReset({ ...reset, newPassword: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
