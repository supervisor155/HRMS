/**
 * pages/Positions.js
 * Position CRUD — admin & manager: full add/edit/delete; employee: read-only.
 * Features: live search by name or qualification, modal form for add/edit.
 */

import React, { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const EMPTY = { PositionName: '', RequiredQualification: '' };

export default function Positions() {
  const { isManager } = useAuth();
  const [positions, setPositions] = useState([]);
  const [search,  setSearch]  = useState('');
  const [modal,   setModal]   = useState(false);
  const [form,    setForm]    = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error,   setError]   = useState('');

  const load = async () => {
    const r = await api.get('/positions');
    setPositions(r.data);
  };

  useEffect(() => { load(); }, []);

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true); };
  const openEdit = p  => { setEditing(p.PositionID); setForm({ PositionName: p.PositionName, RequiredQualification: p.RequiredQualification }); setError(''); setModal(true); };

  const handleSubmit = async e => {
    e.preventDefault(); setError('');
    try {
      if (editing) await api.put(`/positions/${editing}`, form);
      else         await api.post('/positions', form);
      setModal(false); load();
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this position?')) return;
    await api.delete(`/positions/${id}`);
    load();
  };

  const set = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const filtered = positions.filter(p =>
    p.PositionName.toLowerCase().includes(search.toLowerCase()) ||
    p.RequiredQualification.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h1>Positions</h1>
        <div className="header-actions">
          <input className="search-bar" placeholder="Search positions..." value={search} onChange={e => setSearch(e.target.value)} />
          {isManager() && <button className="btn btn-primary" onClick={openAdd}>+ Add Position</button>}
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Position Name</th>
              <th>Required Qualification</th>
              {isManager() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={isManager() ? 4 : 3} className="no-data">No positions found</td></tr>
            )}
            {filtered.map((p, i) => (
              <tr key={p.PositionID}>
                <td>{i + 1}</td>
                <td>{p.PositionName}</td>
                <td>{p.RequiredQualification}</td>
                {isManager() && (
                  <td>
                    <div className="actions">
                      <button className="btn btn-warning btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm"  onClick={() => handleDelete(p.PositionID)}>Delete</button>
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
            <h2>{editing ? 'Edit Position' : 'Add Position'}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Position Name</label>
                  <input name="PositionName" value={form.PositionName} onChange={set} required autoFocus />
                </div>
                <div className="form-group full">
                  <label>Required Qualification</label>
                  <input name="RequiredQualification" value={form.RequiredQualification} onChange={set} required />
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
