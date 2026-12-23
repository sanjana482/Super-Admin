const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Authentication: who is the user?
async function requireAuth(req, res, next) {
  let id;
  try { ({ id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET)); }
  catch { return res.status(401).json({ message: 'Please log in' }); }
  const [rows] = await db.query(
    'SELECT id,fname,lname,email,username,role FROM users WHERE id=? AND is_active=TRUE', [id]);
  if (!rows[0]) return res.status(401).json({ message: 'Please log in' });
  req.user = rows[0];
  next();
}

// Authorization: is the user a super admin?
const requireSuperAdmin = (req, res, next) =>
  req.user.role === 'superadmin' ? next() : res.status(403).json({ message: 'Access denied' });

module.exports = { requireAuth, requireSuperAdmin };