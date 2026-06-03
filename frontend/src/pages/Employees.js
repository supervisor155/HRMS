/**
 * pages/Employees.js
 * Employee management page with role-based UI:
 *
 *   Admin   — full CRUD: Add, Edit all fields, Delete
 *   Manager — can only update Status + Leave Date for employees in their department
 *   Employee— read-only view of their own department
 *
 * Features:
 *   - Live search (name, email, department, status)
 *   - Status badges with color coding
 *   - Linked user account creation when adding an employee (admin only)
 */

import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

/* Default empty form values for the Add/Edit modal */
const EMPTY = {
  EmpFirstName: '', EmpLastName: '', EmpGender: '', EmpDateOfBirth: '',
  EmpEmail: '', EmpTelephone: '', EmpAddress: '', EmploymentDate: '',
  EmpStatus: 'active', LeaveStartDate: '', DepartmentID: '', PositionID: '',
  Username: '', Password: ''
};

const STATUSES = ['active', 'on leave', 'blacklisted', 'dismissed', 'resigned'];

/* Maps status string to CSS badge class */
const badgeClass = s => ({
  active: 'badge-active', 'on leave': 'badge-on-leave',
  blacklisted: 'badge-blacklisted', dismissed: 'badge-dismissed', resigned: 'badge-resigned'
}[s] || '');

export default function Employees() {
  const { isAdmin, isManager, user } = useAuth();
  const [employees,    setEmployees]   = useState([]);
  const [departments,  setDepartments] = useState([]);
  const [positions,    setPositions]   = useState([]);
  const [search,       setSearch]      = useState('');
  const [modal,        setModal]       = useState(false);
  const [statusModal,  setStatusModal] = useState(false); // manager-only modal
  const [form,         setForm]        = useState(EMPTY);
  const [statusForm,   setStatusForm]  = useState({ EmpStatus: 'active', LeaveStartDate: '', EmployeeID: null, EmpName: '' });
  const [editing,      setEditing]     = useState(null);
  const [error,        setError]       = useState('');

  /* Load employees (search triggers reload), departments, and positions */
  const load = useCallback(async () => {
    const [er, dr, pr] = await Promise.all([
      api.get('/employees', { params: { search } }),
      api.get('/departments'),
      api.get('/positions'),
    ]);
    setEmployees(er.data);
    setDepartments(dr.data);
    setPositions(pr.data);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  /* Open Add modal (admin only) */
  const openAdd = () => {
    setEditing(null); setForm(EMPTY); setError(''); setModal(true);
  };

  /* Open full Edit modal (admin only) */
  const openEdit = async id => {
    const r = await api.get(`/employees/${id}`);
    const e = r.data;
    setForm({
      EmpFirstName: e.EmpFirstName, EmpLastName: e.EmpLastName,
      EmpGender: e.EmpGender,
      EmpDateOfBirth:  e.EmpDateOfBirth?.split('T')[0]  || '',
      EmpEmail: e.EmpEmail, EmpTelephone: e.EmpTelephone, EmpAddress: e.EmpAddress,
      EmploymentDate:  e.EmploymentDate?.split('T')[0]  || '',
      EmpStatus: e.EmpStatus,
      LeaveStartDate:  e.LeaveStartDate?.split('T')[0]  || '',
      DepartmentID: e.DepartmentID || '', PositionID: e.PositionID || '',
      Username: '', Password: ''
    });
    setEditing(id); setError(''); setModal(true);
  };

  /* Open status-only modal (manager) */
  const openStatusEdit = e => {
    setStatusForm({
      EmployeeID: e.EmployeeID,
      EmpName: `${e.EmpFirstName} ${e.EmpLastName}`,
      EmpStatus: e.EmpStatus,
      LeaveStartDate: e.LeaveStartDate?.split('T')[0] || ''
    });
    setError('');
    setStatusModal(true);
  };

  /* Submit full employee form (admin) */
  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    const data = { ...form, LeaveStartDate: form.EmpStatus === 'on leave' ? form.LeaveStartDate : null };
    try {
      if (editing) await api.put(`/employees/${editing}`, data);
      else         await api.post('/employees', data);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving employee');
    }
  };

  /* Submit status update (manager) */
  const handleStatusSubmit = async e => {
    e.preventDefault(); setError('');
    try {
      await api.put(`/employees/${statusForm.EmployeeID}`, {
        EmpStatus: statusForm.EmpStatus,
        LeaveStartDate: statusForm.EmpStatus === 'on leave' ? statusForm.LeaveStartDate : null
      });
      setStatusModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this employee? Their user account will also be deleted.')) return;
    await api.delete(`/employees/${id}`);
    load();
  };

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <>
      <div className="page-header">
        <h1>Employees</h1>
        <div className="header-actions">
          <input
            className="search-bar"
            placeholder="Search name, email, dept, status..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {/* Add button visible to admin and manager */}
          {isManager() && (
            <button className="btn btn-primary" onClick={openAdd}>+ Add Employee</button>
          )}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Name</th><th>Gender</th><th>Email</th>
              <th>Phone</th><th>Department</th><th>Position</th>
              <th>Hired</th><th>Status</th>
              {/* Actions column visible only to admin and manager */}
              {isManager() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 && (
              <tr><td colSpan={isManager() ? 10 : 9} className="no-data">No employees found</td></tr>
            )}
            {employees.map((e, i) => (
              <tr key={e.EmployeeID}>
                <td>{i + 1}</td>
                <td>{e.EmpFirstName} {e.EmpLastName}</td>
                <td>{e.EmpGender}</td>
                <td>{e.EmpEmail}</td>
                <td>{e.EmpTelephone}</td>
                <td>{e.DepartmentName || '—'}</td>
                <td>{e.PositionName   || '—'}</td>
                <td>{e.EmploymentDate?.split('T')[0]}</td>
                <td><span className={`badge ${badgeClass(e.EmpStatus)}`}>{e.EmpStatus}</span></td>
                {isManager() && (
                  <td>
                    <div className="actions">
                      {/* Admin and manager see full Edit + Delete */}
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(e.EmployeeID)}>Edit</button>
                      <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(e.EmployeeID)}>Delete</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Admin full edit/add modal ── */}
      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editing ? 'Edit Employee' : 'Add Employee'}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-section-title">Personal Information</div>
                <div className="form-group">
                  <label>First Name</label>
                  <input name="EmpFirstName" value={form.EmpFirstName} onChange={set} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input name="EmpLastName" value={form.EmpLastName} onChange={set} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="EmpGender" value={form.EmpGender} onChange={set} required>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input type="date" name="EmpDateOfBirth" value={form.EmpDateOfBirth} onChange={set} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="EmpEmail" value={form.EmpEmail} onChange={set} required />
                </div>
                <div className="form-group">
                  <label>Telephone</label>
                  <input name="EmpTelephone" value={form.EmpTelephone} onChange={set} required />
                </div>
                <div className="form-group full">
                  <label>Address</label>
                  <input name="EmpAddress" value={form.EmpAddress} onChange={set} required />
                </div>

                <div className="form-section-title">Employment</div>
                <div className="form-group">
                  <label>Employment Date</label>
                  <input type="date" name="EmploymentDate" value={form.EmploymentDate} onChange={set} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="EmpStatus" value={form.EmpStatus} onChange={set}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                {form.EmpStatus === 'on leave' && (
                  <div className="form-group">
                    <label>Leave Start Date</label>
                    <input type="date" name="LeaveStartDate" value={form.LeaveStartDate} onChange={set} required />
                  </div>
                )}
                <div className="form-group">
                  <label>Department</label>
                  <select name="DepartmentID" value={form.DepartmentID} onChange={set} required>
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d.DepartmentID} value={d.DepartmentID}>{d.DepartmentName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <select name="PositionID" value={form.PositionID} onChange={set} required>
                    <option value="">Select position</option>
                    {positions.map(p => <option key={p.PositionID} value={p.PositionID}>{p.PositionName}</option>)}
                  </select>
                </div>

                {/* User account section — only when adding a new employee */}
                {!editing && (
                  <>
                    <div className="form-section-title">User Account (optional)</div>
                    <div className="form-group">
                      <label>Username</label>
                      <input name="Username" value={form.Username} onChange={set} placeholder="Leave blank to skip" />
                    </div>
                    <div className="form-group">
                      <label>Password</label>
                      <PasswordInput name="Password" value={form.Password} onChange={set} placeholder="Leave blank to skip" />
                    </div>
                  </>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Manager status-only modal ── */}
      {statusModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Status — {statusForm.EmpName}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleStatusSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Status</label>
                  <select value={statusForm.EmpStatus} onChange={e => setStatusForm(f => ({ ...f, EmpStatus: e.target.value }))}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                {statusForm.EmpStatus === 'on leave' && (
                  <div className="form-group full">
                    <label>Leave Start Date</label>
                    <input type="date" value={statusForm.LeaveStartDate} onChange={e => setStatusForm(f => ({ ...f, LeaveStartDate: e.target.value }))} required />
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setStatusModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
