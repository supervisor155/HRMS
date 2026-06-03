/**
 * context/AuthContext.js
 * Global authentication state provider.
 *
 * Exposes:
 *   user       — current logged-in user { id, username, role } or null
 *   loading    — true while checking session on app load
 *   login()    — sends credentials, sets user in state
 *   logout()   — destroys session, clears user state
 *   isAdmin()  — returns true if role === 'admin'
 *   isManager()— returns true if role is 'admin' or 'manager'
 *
 * Wrap your app with <AuthProvider> and consume with useAuth() hook.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session on first load
  useEffect(() => {
    api.get('/auth/me')
      .then(r => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const r = await api.post('/auth/login', { username, password });
    setUser(r.data.user);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  // Role helpers — used throughout the app to show/hide UI elements
  const isAdmin   = () => user?.role === 'admin';
  const isManager = () => user?.role === 'admin' || user?.role === 'manager';

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAdmin, isManager }}>
      {children}
    </AuthContext.Provider>
  );
}
