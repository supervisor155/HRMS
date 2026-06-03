/**
 * pages/Users.js
 * User account management — visible and accessible to admin only.
 *
 * Features:
 *   - List all user accounts with their role and linked employee
 *   - Add user with role selection (admin / manager / employee)
 *   - Edit username, role, linked employee; optionally update password
 *   - Password strength indicator on all password fields
 *   - Live search by username or linked employee name
 */

import React, { useEffect, useState } from 'react';
import api from '../api';
import PasswordInput from '../components/PasswordInput';

const EMPTY = { Username: '', Password: '', Role: 'employee', EmployeeID: '' };

/* Color map for role badges */
const ROLE_COLORS = { admin: '#e74c3c', manager: '#2980b9', employee: '#27ae60' };

export default function Users() {
  const [users,     setUsers]     = useState([]);
  const [employees, setEmployees] = useState([]);
  const [search,    setSearch]    = useState('');
  const [modal,     setModal]     = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [editing,   setEditing]   = useState(null);
  const [error,     setError]     = useState('');

  const load = async () => {
    const [ur, er] = await Promise.all([api.get('/users'), api.get('/employees')]);
    setUsers(ur.data);
    setEmployees(er.data);
  };

  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit = u  => { setEditing(u.UserID); setForm({ Username: u.Username, Password: '', Role: u.Role, EmployeeID: u.EmployeeID || '' }); setError(''); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    const data = { ...form, EmployeeID: form.EmployeeID || null };
    try {
      if (editing) await api.put(`/users/${editing}`, data);
      else         await api.post('/users', data);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this user account?')) return;
    await api.delete(`/users/${id}`);
    load();
  };

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const filtered = users.filter(u =>
    u.Username.toLowerCase().includes(search.toLowerCase()) ||
    `${u.EmpFirstName || ''} ${u.EmpLastName || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h1>User Accounts</h1>
        <div className="header-actions">
          <input className="search-bar" placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={openAdd}>+ Add User</button>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>#</th><th>Username</th><th>Role</th><th>Linked Employee</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan="5" className="no-data">No users found</td></tr>}
            {filtered.map((u, i) => (
              <tr key={u.UserID}>
                <td>{i + 1}</td>
                <td>{u.Username}</td>
                <td>
                  {/* Role badge with color */}
                  <span style={{
                    background: ROLE_COLORS[u.Role], color: 'white',
                    padding: '0.18rem 0.55rem', borderRadius: '12px',
                    fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase'
                  }}>
                    {u.Role}
                  </span>
                </td>
                <td>
                  {u.EmpFirstName
                    ? `${u.EmpFirstName} ${u.EmpLastName}`
                    : <em style={{ color: '#aaa' }}>None</em>
                  }
                </td>
                <td>
                  <div className="actions">
                    <button className="btn btn-warning btn-sm" onClick={() => openEdit(u)}>Edit</button>
                    <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(u.UserID)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editing ? 'Edit User' : 'Add User'}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Username</label>
                  <input name="Username" value={form.Username} onChange={set} required autoFocus />
                </div>
                <div className="form-group full">
                  <label>{editing ? 'New Password (leave blank to keep current)' : 'Password'}</label>
                  <PasswordInput name="Password" value={form.Password} onChange={set} required={!editing} />
                </div>
                <div className="form-group full">
                  <label>Role</label>
                  <select name="Role" value={form.Role} onChange={set}>
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label>Link to Employee (optional)</label>
                  <select name="EmployeeID" value={form.EmployeeID} onChange={set}>
                    <option value="">— None —</option>
                    {employees.map(e => (
                      <option key={e.EmployeeID} value={e.EmployeeID}>
                        {e.EmpFirstName} {e.EmpLastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
