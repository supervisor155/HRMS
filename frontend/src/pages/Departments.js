/**
 * pages/Departments.js
 * Department CRUD — admin & manager: full add/edit/delete; employee: read-only.
 * Features: live search, modal form for add/edit.
 */

import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Departments() {
  const { isManager } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [search,  setSearch]  = useState('');
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState({ DepartmentName: '' });
  const [editing, setEditing] = useState(null);
  const [error,   setError]   = useState('');

  const load = async () => {
    const r = await api.get('/departments');
    setDepartments(r.data);
  };

  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditing(null); setForm({ DepartmentName: '' }); setError(''); setModal(true); };
  const openEdit = d  => { setEditing(d.DepartmentID); setForm({ DepartmentName: d.DepartmentName }); setError(''); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    try {
      if (editing) await api.put(`/departments/${editing}`, form);
      else         await api.post('/departments', form);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this department?')) return;
    await api.delete(`/departments/${id}`);
    load();
  };

  const filtered = departments.filter(d =>
    d.DepartmentName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h1>Departments</h1>
        <div className="header-actions">
          <input className="search-bar" placeholder="Search departments..." value={search} onChange={e => setSearch(e.target.value)} />
          {isManager() && <button className="btn btn-primary" onClick={openAdd}>+ Add Department</button>}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Department Name</th>
              {isManager() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={isManager() ? 3 : 2} className="no-data">No departments found</td></tr>
            )}
            {filtered.map((d, i) => (
              <tr key={d.DepartmentID}>
                <td>{i + 1}</td>
                <td>{d.DepartmentName}</td>
                {isManager() && (
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(d)}>Edit</button>
                      <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(d.DepartmentID)}>Delete</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editing ? 'Edit Department' : 'Add Department'}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Department Name</label>
                  <input value={form.DepartmentName} onChange={e => setForm({ DepartmentName: e.target.value })} required autoFocus />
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
