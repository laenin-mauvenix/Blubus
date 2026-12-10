// routes/changePasswordOtp.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const argon2 = require('argon2');
const { sendOtpEmail } = require('../utils/mailer');

const OTP_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const ARGON2_OPTS = { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 };

const PEPPER = process.env.PW_PEPPER || '';

const sha256hex = s => crypto.createHash('sha256').update(s).digest('hex');
const signOtpSession = (payload) =>
  jwt.sign(payload, process.env.OTP_JWT_SECRET, { expiresIn: `${process.env.OTP_JWT_TTL_MIN || 10}m` });

/**
 * POST /api/change-password/otp/request
 * Body: { email }
 * Returns: 200 with message (explicitly says if email not found, per your preference)
 */
router.post('/otp/request', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  try {
    const { rows: users } = await pool.query(
      'SELECT id, email FROM user_details WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [email]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'Email is not registered, please check.' });
    }
    const userId = users[0].id;

    // Enforce resend cooldown: if a recent OTP exists for this user, require cooldown
    const { rows: existing } = await pool.query(
  `SELECT id, last_sent_at
     FROM email_otp_codes
    WHERE user_id=$1
      AND purpose='change_password'
      AND used_at IS NULL
      AND expires_at > NOW()
    ORDER BY id DESC
    LIMIT 1`,
	[userId]
    );
    if (existing.length) {
      const last = new Date(existing[0].last_sent_at).getTime();
      const now = Date.now();
      const deltaSec = Math.floor((now - last) / 1000);
      if (deltaSec < RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({ message: `Please wait ${RESEND_COOLDOWN_SECONDS - deltaSec}s before requesting another code.` });
      }
    }

    // Generate 6-digit OTP (keep leading zeroes)
    const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    const otpHash = sha256hex(otp);

    // Invalidate old unused/expired rows for cleanliness (optional)
    await pool.query(
  `DELETE FROM email_otp_codes
    WHERE user_id=$1
      AND purpose='change_password'
      AND (used_at IS NOT NULL OR expires_at < NOW())`,
  [userId]
	);

    const { rows: ins } = await pool.query(
      `INSERT INTO email_otp_codes
	(user_id, otp_hash, expires_at, attempts_left, requester_ip, purpose)
	VALUES ($1, $2, NOW() + INTERVAL '${OTP_TTL_MINUTES} minutes', $3, $4, $5)
	RETURNING id`,
	[userId, otpHash, MAX_ATTEMPTS, req.ip, 'change_password']
    );

    // Send OTP via email
    await sendOtpEmail(email, otp, OTP_TTL_MINUTES);

    // Update last_sent_at for cooldown
    await pool.query('UPDATE email_otp_codes SET last_sent_at = NOW() WHERE id=$1', [ins[0].id]);

    return res.json({ message: 'OTP sent to your email.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/change-password/otp/verify
 * Body: { email, otp }
 * Returns: { message, changeSessionToken } on success.
 */
router.post('/otp/verify', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

  try {
    const { rows: users } = await pool.query(
      'SELECT id FROM user_details WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [email]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'Email is not registered, please check.' });
    }
    const userId = users[0].id;

    const otpHash = sha256hex(otp);

    const { rows: codes } = await pool.query(
  `SELECT id, expires_at, used_at, attempts_left
     FROM email_otp_codes
    WHERE user_id=$1
      AND purpose='change_password'
    ORDER BY id DESC
    LIMIT 1`,
  [userId]
    );
    if (codes.length === 0) {
      return res.status(400).json({ message: 'No OTP found. Please request a new code.' });
    }

    const code = codes[0];
    if (code.used_at) return res.status(400).json({ message: 'OTP already used. Request a new one.' });
    if (new Date(code.expires_at) < new Date()) return res.status(400).json({ message: 'OTP expired. Request a new one.' });
    if (code.attempts_left <= 0) return res.status(400).json({ message: 'Too many attempts. Request a new OTP.' });

    // Fetch stored hash for the latest code
    const { rows: check } = await pool.query(
      `SELECT otp_hash FROM email_otp_codes WHERE id=$1 LIMIT 1`,
      [code.id]
    );
    const storedHash = check[0].otp_hash;

    if (storedHash !== otpHash) {
      await pool.query(
        'UPDATE email_otp_codes SET attempts_left = attempts_left - 1 WHERE id=$1',
        [code.id]
      );
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }

    // Mark used and issue short-lived JWT permitting password change
    await pool.query('UPDATE email_otp_codes SET used_at = NOW() WHERE id=$1', [code.id]);

    const changeSessionToken = signOtpSession({ uid: userId, email, purpose: 'change_password' });

    return res.json({ message: 'OTP verified.', changeSessionToken });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

/**
 * POST /api/change-password/complete
 * Body: { changeSessionToken, newPassword }
 */
router.post('/complete', async (req, res) => {
  const { changeSessionToken, newPassword } = req.body;
  if (!changeSessionToken || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Invalid request' });
  }

  try {
    const payload = jwt.verify(changeSessionToken, process.env.OTP_JWT_SECRET);
    if (payload.purpose !== 'change_password') {
      return res.status(400).json({ message: 'Invalid token purpose' });
    }

    const pwHash = await argon2.hash((newPassword || '') + PEPPER, ARGON2_OPTS);

    await pool.query('UPDATE user_details SET password_hash=$1, last_updated_dttm=CURRENT_TIMESTAMP WHERE id=$2', [pwHash, payload.uid]);

    // Optional: revoke all sessions for this user here.

    return res.json({ message: 'Password changed successfully.' });
  } catch (e) {
    console.error(e);
    if (e.name === 'TokenExpiredError' || e.name === 'JsonWebTokenError') {
      return res.status(400).json({ message: 'Session expired or invalid. Please verify OTP again.' });
    }
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
