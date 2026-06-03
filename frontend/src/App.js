/**
 * App.js — Root component
 *
 * Structure:
 *   AuthProvider      — wraps everything, provides session state
 *   BrowserRouter     — client-side routing
 *   AppRoutes         — redirects to /login if unauthenticated
 *   Layout            — sidebar + main content shell
 *     Sidebar         — navigation, user info, logout, change-password
 *     main-content    — page routes rendered here
 *
 * RBAC nav visibility:
 *   Admin   — all pages
 *   Manager — Employees (read+status), Departments (read), Positions (read), Leave Report
 *   Employee— Employees (read own dept), Departments (read), Positions (read)
 */

import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Employees from './pages/Employees';
import Departments from './pages/Departments';
import Positions from './pages/Positions';
import Users from './pages/Users';
import LeaveReport from './pages/LeaveReport';
import ChangePassword from './pages/ChangePassword';
import './App.css';

/* Role badge color map */
const ROLE_CLASS = { admin: 'role-admin', manager: 'role-manager', employee: 'role-employee' };

/* ── SIDEBAR ─────────────────────────────────────────────────── */
function Sidebar({ open, onClose }) {
  const { user, logout, isAdmin, isManager } = useAuth();
  const [showChangePw, setShowChangePw] = useState(false);

  return (
    <>
      {/* Dark overlay on mobile when sidebar is open */}
      <div className={`sidebar-overlay ${open ? 'visible' : ''}`} onClick={onClose} />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">🏢 HRMS — D&amp;F Enterprise</div>

        {/* Logged-in user info */}
        <div className="sidebar-user">
          <div className="s-username">👤 {user?.username}</div>
          <div className={`role-badge ${ROLE_CLASS[user?.role]}`}>{user?.role}</div>
        </div>

        {/* Navigation links — visibility controlled by role */}
        <nav className="sidebar-nav" onClick={onClose}>
          <div className="sidebar-section-label">Menu</div>

          <NavLink to="/employees">👥 Employees</NavLink>
          <NavLink to="/departments">🏬 Departments</NavLink>
          <NavLink to="/positions">💼 Positions</NavLink>

          {/* Leave Report — admin and manager only */}
          {isManager() && <NavLink to="/report">📋 Leave Report</NavLink>}

          {/* Users page — admin only */}
          {isAdmin() && (
            <>
              <div className="sidebar-section-label">Administration</div>
              <NavLink to="/users">🔑 Users</NavLink>
            </>
          )}
        </nav>

        {/* Footer: change password + logout */}
        <div className="sidebar-footer">
          <button className="btn-change-pw" onClick={() => { setShowChangePw(true); onClose(); }}>
            🔒 Change Password
          </button>
          <button className="btn-logout-side" onClick={logout}>⬅ Logout</button>
        </div>
      </aside>

      {/* Change Password modal */}
      {showChangePw && <ChangePassword onClose={() => setShowChangePw(false)} />}
    </>
  );
}

/* ── LAYOUT (authenticated shell) ────────────────────────────── */
function Layout() {
  const { isAdmin, isManager } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        {/* Mobile top bar with hamburger */}
        <div className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
            ☰
          </button>
          <span className="topbar-brand">🏢 HRMS</span>
        </div>

        <main className="main-content">
          <Routes>
            <Route path="/employees"   element={<Employees />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/positions"   element={<Positions />} />
            {isManager() && <Route path="/report" element={<LeaveReport />} />}
            {isAdmin()   && <Route path="/users"  element={<Users />} />}
            <Route path="*" element={<Navigate to="/employees" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* ── ROUTE GUARD ─────────────────────────────────────────────── */
function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/employees" />} />
      <Route path="/*"     element={user  ? <Layout /> : <Navigate to="/login" />} />
    </Routes>
  );
}

/* ── ROOT ────────────────────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
