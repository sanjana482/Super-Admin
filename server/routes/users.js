const router = require('express').Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const { requireAuth, requireSuperAdmin } = require('../middleware/auth');

router.use(requireAuth, requireSuperAdmin); // super admin only

// List users
router.get('/', async (req, res) => {
  const [rows] = await db.query(
    'SELECT id,fname,lname,email,username,role,is_active FROM users ORDER BY id');
  res.json(rows);
});

// Create user
router.post('/', async (req, res) => {
  const { fname, lname, email, username, password, role } = req.body || {};
  if (!fname || !lname || !email || !username || !password || password.length < 8 ||
      !['user', 'superadmin'].includes(role))
    return res.status(400).json({ message: 'All fields are required, password must be 8+ characters' });
  await db.query(
    'INSERT INTO users (fname,lname,email,username,password_hash,role) VALUES (?,?,?,?,?,?)',
    [fname, lname, email, username, await bcrypt.hash(password, 12), role]);
  res.status(201).json({ message: 'User created successfully' });
});

// Activate or deactivate user
router.patch('/:id/status', async (req, res) => {
  if (Number(req.params.id) === req.user.id)
    return res.status(400).json({ message: 'You cannot deactivate yourself' });
  await db.query('UPDATE users SET is_active = NOT is_active WHERE id=?', [req.params.id]);
  res.json({ message: 'Status updated' });
});

// Delete user permanently
router.delete('/:id', async (req, res) => {
  if (Number(req.params.id) === req.user.id)
    return res.status(400).json({ message: 'You cannot delete yourself' });
  const [result] = await db.query('DELETE FROM users WHERE id=?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted successfully' });
});
module.exports = router;