const router = require('express').Router();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const { rateLimit } = require('express-rate-limit');
const db = require('../config/db');

const mailer = nodemailer.createTransport({
  service: 'gmail', auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
});
const hash = t => crypto.createHash('sha256').update(t).digest('hex');

router.post('/forgot', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5 }), async (req, res) => {
  const email = req.body?.email || '';
  const token = crypto.randomBytes(32).toString('hex');
  const [result] = await db.query(
    `UPDATE users SET reset_hash=?, reset_expires=DATE_ADD(NOW(), INTERVAL 15 MINUTE)
     WHERE email=? AND is_active=TRUE`, [hash(token), email]);
  if (result.affectedRows) {
    mailer.sendMail({
      from: process.env.MAIL_USER, to: email, subject: 'Reset your password',
      text: `Reset link (valid for 15 minutes): ${process.env.APP_URL}/reset/${token}`,
    }).catch(err => console.error(err.message));
  }
  // same reply for every email, so nobody can find out who has an account
  res.json({ message: 'If the email exists, a reset link has been sent' });
});

router.post('/reset', async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password || password.length < 8)
    return res.status(400).json({ message: 'Password must be 8+ characters' });
  const [result] = await db.query(
    `UPDATE users SET password_hash=?, reset_hash=NULL, reset_expires=NULL
     WHERE reset_hash=? AND reset_expires > NOW() AND is_active=TRUE`,
    [await bcrypt.hash(password, 12), hash(token)]);
  if (!result.affectedRows) return res.status(400).json({ message: 'Link is invalid or expired' });
  res.json({ message: 'Password changed. You can log in now' });
});

module.exports = router;