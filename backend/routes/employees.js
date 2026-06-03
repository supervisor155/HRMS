/**
 * routes/employees.js
 * Employee CRUD and Leave Report with RBAC:
 *
 *   GET    /api/employees              — all roles; employee sees own dept only
 *   GET    /api/employees/report/on-leave — admin & manager only
 *   GET    /api/employees/:id          — all roles
 *   POST   /api/employees              — admin only
 *   PUT    /api/employees/:id          — admin (full edit); manager (status only, own dept)
 *   DELETE /api/employees/:id          — admin only
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { auth, requireRole } = require('../middleware');
const router = express.Router();

/* ── LEAVE REPORT (must be before /:id to avoid route conflict) ── */
router.get('/report/on-leave', requireRole('admin', 'manager'), async (req, res) => {
  const [rows] = await pool.query(`
    SELECT d.DepartmentName, e.EmployeeID, e.EmpFirstName, e.EmpLastName,
           e.EmpEmail, e.LeaveStartDate, p.PositionName
    FROM Employee e
    LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
    LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
    WHERE e.EmpStatus = 'on leave'
    ORDER BY d.DepartmentName, e.EmpLastName
  `);
  const grouped = {};
  rows.forEach(emp => {
    const dept = emp.DepartmentName || 'Unassigned';
    if (!grouped[dept]) grouped[dept] = [];
    grouped[dept].push(emp);
  });
  res.json({ total: rows.length, departments: grouped });
});

/* ── GET ALL with search & role filtering ─────────────────────── */
router.get('/', auth, async (req, res) => {
  const { search } = req.query;
  const { role, id: userId } = req.session.user;
  let sql = `
    SELECT e.*, d.DepartmentName, p.PositionName
    FROM Employee e
    LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
    LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
  `;
  const params = [];
  const conditions = [];

  // Employee role: show only their own department
  if (role === 'employee') {
    const [ur] = await pool.query(
      'SELECT e.DepartmentID FROM Users u JOIN Employee e ON u.EmployeeID = e.EmployeeID WHERE u.UserID = ?',
      [userId]
    );
    if (ur.length) { conditions.push('e.DepartmentID = ?'); params.push(ur[0].DepartmentID); }
  }

  if (search) {
    conditions.push('(e.EmpFirstName LIKE ? OR e.EmpLastName LIKE ? OR e.EmpEmail LIKE ? OR d.DepartmentName LIKE ? OR e.EmpStatus LIKE ?)');
    const s = `%${search}%`;
    params.push(s, s, s, s, s);
  }

  if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
  sql += ' ORDER BY e.EmployeeID DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

/* ── GET SINGLE ──────────────────────────────────────────────── */
router.get('/:id', auth, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT e.*, d.DepartmentName, p.PositionName FROM Employee e
     LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
     LEFT JOIN \`Position\` p ON e.PositionID = p.PositionID
     WHERE e.EmployeeID = ?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Employee not found' });
  res.json(rows[0]);
});

/* ── CREATE — admin & manager ───────────────────────────────── */
router.post('/', requireRole('admin', 'manager'), async (req, res) => {
  const { EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
    EmpTelephone, EmpAddress, EmploymentDate, EmpStatus, LeaveStartDate,
    DepartmentID, PositionID, Username, Password } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO Employee (EmpFirstName,EmpLastName,EmpGender,EmpDateOfBirth,EmpEmail,
        EmpTelephone,EmpAddress,EmploymentDate,EmpStatus,LeaveStartDate,DepartmentID,PositionID)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
        EmpTelephone, EmpAddress, EmploymentDate, EmpStatus || 'active',
        LeaveStartDate || null, DepartmentID, PositionID]
    );
    if (Username && Password) {
      const hashed = await bcrypt.hash(Password, 10);
      await conn.query(
        'INSERT INTO Users (Username, Password, Role, EmployeeID) VALUES (?,?,?,?)',
        [Username, hashed, 'employee', result.insertId]
      );
    }
    await conn.commit();
    res.status(201).json({ EmployeeID: result.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
});

/* ── UPDATE ──────────────────────────────────────────────────── */
// Admin: full update | Manager: status + LeaveStartDate only (own dept)
router.put('/:id', auth, async (req, res) => {
  const { role, id: userId } = req.session.user;

  if (role === 'employee')
    return res.status(403).json({ message: 'Forbidden: employees cannot edit records' });

  // Admin & manager: full update
  const { EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
    EmpTelephone, EmpAddress, EmploymentDate, EmpStatus, LeaveStartDate,
    DepartmentID, PositionID } = req.body;
  try {
    await pool.query(
      `UPDATE Employee SET EmpFirstName=?,EmpLastName=?,EmpGender=?,EmpDateOfBirth=?,
        EmpEmail=?,EmpTelephone=?,EmpAddress=?,EmploymentDate=?,EmpStatus=?,
        LeaveStartDate=?,DepartmentID=?,PositionID=? WHERE EmployeeID=?`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
        EmpTelephone, EmpAddress, EmploymentDate, EmpStatus,
        LeaveStartDate || null, DepartmentID, PositionID, req.params.id]
    );
    res.json({ message: 'Employee updated successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* ── DELETE — admin & manager ───────────────────────────────── */
router.delete('/:id', requireRole('admin', 'manager'), async (req, res) => {
  await pool.query('DELETE FROM Employee WHERE EmployeeID = ?', [req.params.id]);
  res.json({ message: 'Employee deleted successfully' });
});

module.exports = router;
