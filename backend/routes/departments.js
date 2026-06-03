/**
 * routes/departments.js
 * Department CRUD with RBAC:
 *   GET    /api/departments       — all roles (read)
 *   POST   /api/departments       — admin only
 *   PUT    /api/departments/:id   — admin only
 *   DELETE /api/departments/:id   — admin only
 */

const express = require('express');
const pool = require('../db');
const { auth, requireRole } = require('../middleware');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM Department ORDER BY DepartmentName');
  res.json(rows);
});

router.post('/', requireRole('admin', 'manager'), async (req, res) => {
  const { DepartmentName } = req.body;
  if (!DepartmentName) return res.status(400).json({ message: 'DepartmentName is required' });
  try {
    const [result] = await pool.query('INSERT INTO Department (DepartmentName) VALUES (?)', [DepartmentName]);
    res.status(201).json({ DepartmentID: result.insertId, DepartmentName });
  } catch {
    res.status(400).json({ message: 'Department name must be unique' });
  }
});

router.put('/:id', requireRole('admin', 'manager'), async (req, res) => {
  const { DepartmentName } = req.body;
  try {
    await pool.query('UPDATE Department SET DepartmentName = ? WHERE DepartmentID = ?', [DepartmentName, req.params.id]);
    res.json({ message: 'Department updated' });
  } catch {
    res.status(400).json({ message: 'Update failed' });
  }
});

router.delete('/:id', requireRole('admin', 'manager'), async (req, res) => {
  await pool.query('DELETE FROM Department WHERE DepartmentID = ?', [req.params.id]);
  res.json({ message: 'Department deleted' });
});

module.exports = router;
