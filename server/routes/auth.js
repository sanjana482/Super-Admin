const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const MAX_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes
const attempts = new Map(); // failed attempts per IP

function sendLocked(res, lockedUntil) {
  const retryAfter = Math.ceil((lockedUntil - Date.now()) / 1000);
  res.status(429).json({ message: 'Too many wrong attempts', retryAfter });
}

// Block login after too many wrong passwords
function limiter(req, res, next) {
  let entry = attempts.get(req.ip);
  if (entry?.lockedUntil && Date.now() >= entry.lockedUntil) entry = undefined; // lock expired
  entry = entry || { count: 0, lockedUntil: 0 };
  if (entry.lockedUntil) return sendLocked(res, entry.lockedUntil);

  entry.count++;
  if (entry.count >= MAX_ATTEMPTS) entry.lockedUntil = Date.now() + LOCK_TIME;
  attempts.set(req.ip, entry);
  req.attempt = entry;
  next();
}

router.post('/login', limiter, async (req, res) => {
  const { login, password } = req.body || {};
  if (!login || !password) return res.status(400).json({ message: 'Both fields are required' });

  const [rows] = await db.query(
    'SELECT * FROM users WHERE (username=? OR email=?) AND is_active=TRUE', [login, login]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    if (req.attempt.lockedUntil) return sendLocked(res, req.attempt.lockedUntil);
    return res.status(401).json({
      message: `Invalid username or password. ${MAX_ATTEMPTS - req.attempt.count} attempts left`,
    });
  }
  attempts.delete(req.ip); // successful login resets the count

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, {
    httpOnly: true, sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', maxAge: 8 * 3600 * 1000,
  });
  const { password_hash, ...safeUser } = user; // never send the hash
  res.json(safeUser);
});
  const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
};

// Login route ke andar (res.cookie ki jagah):
res.cookie('token', token, {
  ...cookieOptions,
  maxAge: 24 * 60 * 60 * 1000
});

// Logout route ke andar (res.clearCookie ki jagah):
res.clearCookie('token', cookieOptions);
router.post('/logout', (req, res) => res.clearCookie('token').json({ message: 'Logged out' }));
router.get('/me', requireAuth, (req, res) => res.json(req.user));

module.exports = router;