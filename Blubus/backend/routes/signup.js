// routes/signup.js
const express = require('express');
const router = express.Router();
const pool = require('../db');            // keep same path as in your project
const argon2 = require('argon2');

const PEPPER = process.env.PW_PEPPER || '';

/**
 * Field-level uniqueness check
 * GET /api/users/check?field=mobile&value=9876543210
 * GET /api/users/check?field=email&value=a@b.com
 * GET /api/users/check?field=user_id&value=parthi
 */
router.get('/check', async (req, res) => {
  try {
    const { field, value } = req.query;
    if (!field || !value) {
      return res.status(400).json({ message: 'field and value are required' });
    }

    let sql, params;
    if (field === 'mobile') {
      sql = 'SELECT 1 FROM user_details WHERE mobile = $1 LIMIT 1';
      params = [value];
    } else if (field === 'email') {
      sql = 'SELECT 1 FROM user_details WHERE LOWER(email) = LOWER($1) LIMIT 1';
      params = [value];
    } else if (field === 'user_id') {
      sql = 'SELECT 1 FROM user_details WHERE LOWER(user_id) = LOWER($1) LIMIT 1';
      params = [value];
    } else {
      return res.status(400).json({ message: 'Unsupported field' });
    }

    const r = await pool.query(sql, params);
    const exists = r.rowCount > 0;

    const msg = {
      user_id: 'User ID is already taken. Please choose a different one.',
      email: 'Email ID is already registered. Try signing in or use another email.',
      mobile: 'Mobile number is already registered with another account.'
    }[field];

    return res.json({ field, exists, message: exists ? msg : null });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ message: 'Server error' });
  }
});

/**
 * Signup
 * POST /api/users
 * Body: { first_name, last_name, dob, gender, address, mobile, email, user_id, password }
 *
 * Default (unchanged): returns { message: 'User saved successfully' }
 * Opt-in: add ?returnUser=1 (or header X-Return-User: 1) to also return { user: {...} }
 */
router.post('/', async (req, res) => {
  const { first_name, last_name, dob, gender, address, mobile, email, user_id, password } = req.body;

  try {
    if (!password) {
      return res.status(400).json({ message: 'Password required' });
    }

    // Full uniqueness check (case-insensitive for email/user_id, exact for mobile)
    const [uidQ, mobQ, mailQ] = await Promise.all([
      pool.query('SELECT 1 FROM user_details WHERE LOWER(user_id) = LOWER($1) LIMIT 1', [user_id]),
      pool.query('SELECT 1 FROM user_details WHERE mobile = $1 LIMIT 1', [mobile]),
      pool.query('SELECT 1 FROM user_details WHERE LOWER(email) = LOWER($1) LIMIT 1', [email]),
    ]);

    const messages = [];
    if (uidQ.rowCount > 0)  messages.push('User ID already exists. Please choose a different one.');
    if (mailQ.rowCount > 0) messages.push('Email ID is already registered. Try signing in or use another email.');
    if (mobQ.rowCount > 0)  messages.push('Mobile number is already registered with another account.');
    if (messages.length) return res.status(409).json({ messages });

    // Hash password (argon2id)
    const password_hash = await argon2.hash((password || '') + PEPPER, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    // Insert
    await pool.query(
      `INSERT INTO user_details
        (first_name, last_name, dob, gender, address, mobile, email, user_id, password_hash, user_role, created_dttm, last_updated_dttm)
       VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)`,
      [first_name, last_name, dob, gender, address, mobile, email, user_id, password_hash, 'User']
    );

    // Default behavior: only message (backwards compatible)
    const wantsUser =
      (req.query && String(req.query.returnUser) === '1') ||
      req.get('X-Return-User') === '1';

    if (!wantsUser) {
      return res.json({ message: 'User saved successfully' });
    }

    // Opt-in: return the created user (same shape as login responses)
    const { rows } = await pool.query(
      `SELECT first_name, last_name, dob, gender, address, mobile, email, user_id, user_role, photo_url
         FROM user_details
        WHERE LOWER(email)=LOWER($1)
        LIMIT 1`,
      [email]
    );
    const user = rows[0] || null;

    return res.json({ message: 'User saved successfully', user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
