/**
 * middleware.js
 * Shared authentication and role-based access control (RBAC) middleware.
 *
 * auth         — ensures the request has an active session (any logged-in user)
 * requireRole  — ensures the logged-in user has one of the specified roles
 *
 * Usage:
 *   router.get('/protected', auth, handler);
 *   router.post('/admin-only', requireRole('admin'), handler);
 *   router.put('/admin-or-manager', requireRole('admin','manager'), handler);
 */

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized: please log in' });
  next();
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ message: 'Unauthorized: please log in' });
  if (!roles.includes(req.session.user.role))
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  next();
};

module.exports = { auth, requireRole };
