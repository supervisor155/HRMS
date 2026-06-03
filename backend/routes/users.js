/**
 * routes/users.js
 * User account management — admin only for all operations.
 *   GET    /api/users       — list all users with linked employee names
 *   POST   /api/users       — create a new user account
 *   PUT    /api/users/:id   — update username, password, role, or linked employee
 *   DELETE /api/users/:id   — delete a user account
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { requireRole } = require('../middleware');
const router = express.Router();

router.get('/', requireRole('admin'), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.UserID, u.Username, u.Role, u.EmployeeID, e.EmpFirstName, e.EmpLastName
     FROM Users u LEFT JOIN Employee e ON u.EmployeeID = e.EmployeeID
     ORDER BY u.UserID`
  );
  res.json(rows);
});

router.post('/', requireRole('admin'), async (req, res) => {
  const { Username, Password, Role, EmployeeID } = req.body;
  if (!Username || !Password) return res.status(400).json({ message: 'Username and Password are required' });
  try {
    const hashed = await bcrypt.hash(Password, 10);
    const [result] = await pool.query(
      'INSERT INTO Users (Username, Password, Role, EmployeeID) VALUES (?, ?, ?, ?)',
      [Username, hashed, Role || 'employee', EmployeeID || null]
    );
    res.status(201).json({ UserID: result.insertId, Username });
  } catch {
    res.status(400).json({ message: 'Username must be unique' });
  }
});

router.put('/:id', requireRole('admin'), async (req, res) => {
  const { Username, Password, Role, EmployeeID } = req.body;
  try {
    if (Password) {
      const hashed = await bcrypt.hash(Password, 10);
      await pool.query(
        'UPDATE Users SET Username=?, Password=?, Role=?, EmployeeID=? WHERE UserID=?',
        [Username, hashed, Role, EmployeeID || null, req.params.id]
      );
    } else {
      await pool.query(
        'UPDATE Users SET Username=?, Role=?, EmployeeID=? WHERE UserID=?',
        [Username, Role, EmployeeID || null, req.params.id]
      );
    }
    res.json({ message: 'User updated' });
  } catch {
    res.status(400).json({ message: 'Update failed — username may already exist' });
  }
});

router.delete('/:id', requireRole('admin'), async (req, res) => {
  await pool.query('DELETE FROM Users WHERE UserID = ?', [req.params.id]);
  res.json({ message: 'User deleted' });
});

module.exports = router;
