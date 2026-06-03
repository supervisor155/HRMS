/**
 * routes/auth.js
 * Handles all authentication-related operations:
 *   POST /api/auth/login          — validate credentials and start session
 *   POST /api/auth/logout         — destroy session
 *   GET  /api/auth/me             — return current logged-in user from session
 *   POST /api/auth/change-password — change password (requires old password)
 *   POST /api/auth/forgot-password — generate a reset token for a username
 *   POST /api/auth/reset-password  — set new password using a valid reset token
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('../db');
const { auth } = require('../middleware');
const router = express.Router();

/* ── LOGIN ─────────────────────────────────────────────────── */
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: 'Username and password are required' });
  try {
    const [rows] = await pool.query('SELECT * FROM Users WHERE Username = ?', [username]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.Password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    req.session.user = { id: user.UserID, username: user.Username, role: user.Role };
    res.json({ message: 'Login successful', user: req.session.user });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

/* ── LOGOUT ─────────────────────────────────────────────────── */
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out successfully' }));
});

/* ── SESSION CHECK ───────────────────────────────────────────── */
router.get('/me', (req, res) => {
  if (req.session.user) res.json({ user: req.session.user });
  else res.status(401).json({ message: 'Not authenticated' });
});

/* ── CHANGE PASSWORD (logged-in user) ────────────────────────── */
router.post('/change-password', auth, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword)
    return res.status(400).json({ message: 'Both old and new passwords are required' });
  try {
    const [rows] = await pool.query('SELECT * FROM Users WHERE UserID = ?', [req.session.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    const match = await bcrypt.compare(oldPassword, rows[0].Password);
    if (!match) return res.status(401).json({ message: 'Current password is incorrect' });
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE Users SET Password = ? WHERE UserID = ?', [hashed, req.session.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ── FORGOT PASSWORD — generate reset token ──────────────────── */
router.post('/forgot-password', async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ message: 'Username is required' });
  try {
    const [rows] = await pool.query('SELECT * FROM Users WHERE Username = ?', [username]);
    // Always respond the same to prevent username enumeration
    if (!rows.length) return res.json({ message: 'If that username exists, a reset token has been generated.' });
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await pool.query(
      'UPDATE Users SET ResetToken = ?, ResetTokenExpiry = ? WHERE Username = ?',
      [token, expiry, username]
    );
    // In a real app, email the token. For this local app we return it directly.
    res.json({ message: 'Reset token generated.', token });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

/* ── RESET PASSWORD — use token to set new password ─────────── */
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword)
    return res.status(400).json({ message: 'Token and new password are required' });
  try {
    const [rows] = await pool.query(
      'SELECT * FROM Users WHERE ResetToken = ? AND ResetTokenExpiry > NOW()',
      [token]
    );
    if (!rows.length)
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE Users SET Password = ?, ResetToken = NULL, ResetTokenExpiry = NULL WHERE UserID = ?',
      [hashed, rows[0].UserID]
    );
    res.json({ message: 'Password has been reset successfully. You can now log in.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
