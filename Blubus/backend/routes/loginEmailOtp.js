// routes/loginEmailOtp.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { sendOtpEmail } = require('../utils/mailer');

const OTP_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

const sha256hex = s => crypto.createHash('sha256').update(s).digest('hex');

// For unregistered emails we store OTPs keyed by email
// Suggested DDL (run once):
// CREATE TABLE IF NOT EXISTS email_otp_free (
//   id SERIAL PRIMARY KEY,
//   email TEXT NOT NULL,
//   otp_hash TEXT NOT NULL,
//   expires_at TIMESTAMP NOT NULL,
//   used_at TIMESTAMP NULL,
//   attempts_left INT NOT NULL DEFAULT 5,
//   last_sent_at TIMESTAMP NULL,
//   requester_ip TEXT,
//   purpose TEXT DEFAULT 'signup'
// );
// CREATE INDEX IF NOT EXISTS idx_email_otp_free_email ON email_otp_free (LOWER(email));

// --- Request OTP (works for BOTH registered & unregistered emails) ---
router.post('/request', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  try {
    const { rows: users } = await pool.query(
      'SELECT id, email FROM user_details WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [email]
    );

    const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    const otpHash = sha256hex(otp);

    if (users.length > 0) {
      // --- Registered path (existing code) ---
      const userId = users[0].id;

      const { rows: existing } = await pool.query(
        `SELECT id, last_sent_at
           FROM email_otp_codes
          WHERE user_id=$1
            AND used_at IS NULL
            AND expires_at > NOW()
            AND (purpose IS NULL OR purpose='login')
          ORDER BY id DESC
          LIMIT 1`,
        [userId]
      );

      if (existing.length) {
        const last = new Date(existing[0].last_sent_at).getTime();
        const deltaSec = Math.floor((Date.now() - last) / 1000);
        if (deltaSec < RESEND_COOLDOWN_SECONDS) {
          return res.status(429).json({ message: `Please wait ${RESEND_COOLDOWN_SECONDS - deltaSec}s before requesting another code.` });
        }
      }

      await pool.query(
        `DELETE FROM email_otp_codes
          WHERE user_id=$1 AND (used_at IS NOT NULL OR expires_at < NOW())`,
        [userId]
      );

      const { rows: ins } = await pool.query(
        `INSERT INTO email_otp_codes (user_id, otp_hash, expires_at, attempts_left, requester_ip)
         VALUES ($1,$2, NOW() + INTERVAL '${OTP_TTL_MINUTES} minutes', $3, $4)
         RETURNING id`,
        [userId, otpHash, MAX_ATTEMPTS, req.ip]
      );

      await sendOtpEmail(email, otp, OTP_TTL_MINUTES);
      await pool.query('UPDATE email_otp_codes SET last_sent_at = NOW() WHERE id=$1', [ins[0].id]);
      return res.json({ message: 'OTP sent to your email.' });
    }

    // --- Unregistered path (new) ---
    const { rows: existingFree } = await pool.query(
      `SELECT id, last_sent_at
         FROM email_otp_free
        WHERE LOWER(email)=LOWER($1)
          AND used_at IS NULL
          AND expires_at > NOW()
          AND (purpose IS NULL OR purpose='signup')
        ORDER BY id DESC
        LIMIT 1`,
      [email]
    );
    if (existingFree.length) {
      const last = new Date(existingFree[0].last_sent_at).getTime();
      const deltaSec = Math.floor((Date.now() - last) / 1000);
      if (deltaSec < RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({ message: `Please wait ${RESEND_COOLDOWN_SECONDS - deltaSec}s before requesting another code.` });
      }
    }

    await pool.query(
      `DELETE FROM email_otp_free
        WHERE LOWER(email)=LOWER($1) AND (used_at IS NOT NULL OR expires_at < NOW())`,
      [email]
    );

    const { rows: insFree } = await pool.query(
      `INSERT INTO email_otp_free (email, otp_hash, expires_at, attempts_left, requester_ip, purpose)
       VALUES ($1,$2, NOW() + INTERVAL '${OTP_TTL_MINUTES} minutes', $3, $4, 'signup')
       RETURNING id`,
      [email, otpHash, MAX_ATTEMPTS, req.ip]
    );

    await sendOtpEmail(email, otp, OTP_TTL_MINUTES);
    await pool.query('UPDATE email_otp_free SET last_sent_at = NOW() WHERE id=$1', [insFree[0].id]);

    return res.json({ message: 'OTP sent to your email.' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

// --- Verify OTP ---
router.post('/verify', async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required' });

  try {
    const { rows: users } = await pool.query(
      'SELECT * FROM user_details WHERE LOWER(email)=LOWER($1) LIMIT 1',
      [email]
    );
    if (users.length > 0) {
      // Registered: verify in email_otp_codes, then return user (existing behavior)
      const user = users[0];
      const userId = user.id;
      const { rows: codes } = await pool.query(
        `SELECT id, expires_at, used_at, attempts_left, otp_hash
           FROM email_otp_codes
          WHERE user_id=$1
            AND (purpose IS NULL OR purpose='login')
          ORDER BY id DESC
          LIMIT 1`,
        [userId]
      );
      if (codes.length === 0) return res.status(400).json({ message: 'No OTP found. Please request a new code.' });

      const code = codes[0];
      if (code.used_at) return res.status(400).json({ message: 'OTP already used. Request a new one.' });
      if (new Date(code.expires_at) < new Date()) return res.status(400).json({ message: 'OTP expired. Request a new one.' });
      if (code.attempts_left <= 0) return res.status(400).json({ message: 'Too many attempts. Request a new OTP.' });

      const otpHash = sha256hex(otp);
      if (otpHash !== code.otp_hash) {
        await pool.query('UPDATE email_otp_codes SET attempts_left = attempts_left - 1 WHERE id=$1', [code.id]);
        return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
      }
      await pool.query('UPDATE email_otp_codes SET used_at = NOW() WHERE id=$1', [code.id]);

      return res.json({
        message: 'Login successful',
        loginType: 'User',
        user: {
          first_name: user.first_name,
          last_name: user.last_name,
          user_id: user.user_id,
          dob: user.dob,
          gender: user.gender,
          address: user.address,
          mobile: user.mobile,
          email: user.email,
          user_role: user.user_role,
          photo_url: user.photo_url
        }
      });
    }

    // Unregistered: verify in email_otp_free → respond with next:'signup'
    const { rows: codesFree } = await pool.query(
      `SELECT id, expires_at, used_at, attempts_left, otp_hash
         FROM email_otp_free
        WHERE LOWER(email)=LOWER($1)
          AND (purpose IS NULL OR purpose='signup')
        ORDER BY id DESC
        LIMIT 1`,
      [email]
    );
    if (codesFree.length === 0) return res.status(400).json({ message: 'No OTP found. Please request a new code.' });

    const code = codesFree[0];
    if (code.used_at) return res.status(400).json({ message: 'OTP already used. Request a new one.' });
    if (new Date(code.expires_at) < new Date()) return res.status(400).json({ message: 'OTP expired. Request a new one.' });
    if (code.attempts_left <= 0) return res.status(400).json({ message: 'Too many attempts. Request a new OTP.' });

    const otpHash = sha256hex(otp);
    if (otpHash !== code.otp_hash) {
      await pool.query('UPDATE email_otp_free SET attempts_left = attempts_left - 1 WHERE id=$1', [code.id]);
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }
    await pool.query('UPDATE email_otp_free SET used_at = NOW() WHERE id=$1', [code.id]);

    const signup_token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '10m' });
    return res.json({ message: 'OTP verified. Proceed to signup.', next: 'signup', signup_token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
