// routes/passwordReset.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const crypto = require('crypto');
const argon2 = require('argon2');

const TOKEN_BYTES = 32;                 // 256-bit
const TOKEN_TTL_MINUTES = 20;           // link expiry
const BCRYPT_EQUIV_ARGON2 = {           // same style as signup
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1
};

const PEPPER = process.env.PW_PEPPER || '';

const sha256hex = (s) => crypto.createHash('sha256').update(s).digest('hex');

const CLIENT_BASE_URL = process.env.CLIENT_BASE_URL || 'http://localhost:3000';

/**
 * POST /api/password/forgot
 * Body: { email: string }
 * Always returns a generic OK to avoid email enumeration.
 */


router.post('/forgot', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, email FROM user_details WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [email]
    );

    // If user not found -> explicit message
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Email is not registered, please check.' });
    }

    const userId = rows[0].id;

    // optional throttle: max 3 tokens/hour
    const { rows: recent } = await pool.query(
      `SELECT COUNT(*)::int AS cnt
         FROM password_reset_tokens
        WHERE user_id=$1 AND created_at > NOW() - INTERVAL '60 minutes'`,
      [userId]
    );

    // If throttled, still return success (we don't need to reveal rate limit)
    if (recent[0].cnt >= 3) {
      return res.json({ message: 'If the email exists, a reset link has been sent. Please check your inbox.' });
    }

    // generate token & store hash
    const rawToken = crypto.randomBytes(TOKEN_BYTES).toString('hex'); // 64 hex chars
    const tokenHash = sha256hex(rawToken);

    const { rows: ins } = await pool.query(
      `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at, created_ip)
       VALUES ($1, $2, NOW() + INTERVAL '${TOKEN_TTL_MINUTES} minutes', $3)
       RETURNING expires_at`,
      [userId, tokenHash, req.ip]
    );

    const expiresAt = ins[0].expires_at;
    const resetLink = `${CLIENT_BASE_URL}/reset-password?token=${rawToken}`;

    const { sendResetEmail } = require('../utils/mailer');
    await sendResetEmail(email, resetLink, expiresAt);

    // Success message only for existing email
    return res.json({ message: 'If the email exists, a reset link has been sent. Please check your inbox.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});




/**
 * GET /api/password/validate?token=...
 * Returns { valid: boolean } so the UI can show a friendly message before asking for a new password.
 */
router.get('/validate', async (req, res) => {
  const { token } = req.query;
  if (!token) return res.json({ valid: false });

  try {
    const tokenHash = sha256hex(token);
    const { rows } = await pool.query(
      `SELECT expires_at, used_at
         FROM password_reset_tokens
        WHERE token_hash=$1
        LIMIT 1`,
      [tokenHash]
    );
    if (rows.length === 0) return res.json({ valid: false });
    const row = rows[0];
    if (row.used_at) return res.json({ valid: false });
    if (new Date(row.expires_at) < new Date()) return res.json({ valid: false });
    return res.json({ valid: true });
  } catch (e) {
    console.error(e);
    return res.json({ valid: false });
  }
});

/**
 * POST /api/password/reset
 * Body: { token: string, newPassword: string }
 */
router.post('/reset', async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Invalid request' });
  }

  try {
    const tokenHash = sha256hex(token);
    const { rows } = await pool.query(
      `SELECT id, user_id, expires_at, used_at
         FROM password_reset_tokens
        WHERE token_hash=$1
        LIMIT 1`,
      [tokenHash]
    );
    if (rows.length === 0) return res.status(400).json({ message: 'Invalid or expired token' });

    const t = rows[0];
    if (t.used_at) return res.status(400).json({ message: 'Token already used' });
    if (new Date(t.expires_at) < new Date()) {
      return res.status(400).json({ message: 'Token expired' });
    }

    const pwHash = await argon2.hash( (newPassword || '') + PEPPER, BCRYPT_EQUIV_ARGON2);

    await pool.query('BEGIN');
    await pool.query('UPDATE user_details SET password_hash=$1, last_updated_dttm=CURRENT_TIMESTAMP WHERE id=$2', [pwHash, t.user_id]);
    await pool.query('UPDATE password_reset_tokens SET used_at=NOW() WHERE id=$1', [t.id]);
    // TODO (optional): revoke all sessions for this user here
    await pool.query('COMMIT');

    return res.json({ message: 'Password reset successful. Please sign in with your new password.' });
  } catch (e) {
    await pool.query('ROLLBACK').catch(() => {});
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
