/**
 * routes/positions.js
 * Position CRUD with RBAC:
 *   GET    /api/positions       — all roles (read)
 *   POST   /api/positions       — admin only
 *   PUT    /api/positions/:id   — admin only
 *   DELETE /api/positions/:id   — admin only
 */

const express = require('express');
const pool = require('../db');
const { auth, requireRole } = require('../middleware');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM `Position` ORDER BY PositionName');
  res.json(rows);
});

router.post('/', requireRole('admin', 'manager'), async (req, res) => {
  const { PositionName, RequiredQualification } = req.body;
  if (!PositionName || !RequiredQualification)
    return res.status(400).json({ message: 'All fields are required' });
  const [result] = await pool.query(
    'INSERT INTO `Position` (PositionName, RequiredQualification) VALUES (?, ?)',
    [PositionName, RequiredQualification]
  );
  res.status(201).json({ PositionID: result.insertId, PositionName, RequiredQualification });
});

router.put('/:id', requireRole('admin', 'manager'), async (req, res) => {
  const { PositionName, RequiredQualification } = req.body;
  await pool.query(
    'UPDATE `Position` SET PositionName = ?, RequiredQualification = ? WHERE PositionID = ?',
    [PositionName, RequiredQualification, req.params.id]
  );
  res.json({ message: 'Position updated' });
});

router.delete('/:id', requireRole('admin', 'manager'), async (req, res) => {
  await pool.query('DELETE FROM `Position` WHERE PositionID = ?', [req.params.id]);
  res.json({ message: 'Position deleted' });
});

module.exports = router;
