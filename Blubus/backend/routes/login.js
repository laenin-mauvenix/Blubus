const express = require('express');
const router = express.Router();
const pool = require('../db');
const argon2 = require('argon2');               // NEW
const PEPPER = process.env.PW_PEPPER || '';     // NEW

router.post('/', async (req, res) => {
  const {
    loginType,       // "User" | "Agent"
    userIdOrEmail,   // for User
    agentId,         // for Agent
    password
  } = req.body;

  const type = String(loginType || 'User').trim().toLowerCase();
  console.log("Backend Called")
  if (!password) {
    return res.status(400).json({ message: 'Password is required' });
  }

  try {
    let rows;

    if (type === 'agent') {
      if (!agentId) {
        return res.status(400).json({ message: 'Agent ID is required' });
      }

      const agentQuery = `
        SELECT *
          FROM user_details
         WHERE user_id = $1
           AND UPPER(COALESCE(user_role,'')) = 'AGENT'
         LIMIT 1
      `;
      ({ rows } = await pool.query(agentQuery, [agentId]));

      if (rows.length === 0) {
        return res.status(400).json({ message: 'Agent not found' });
      }
    } else {
      if (!userIdOrEmail) {
        return res.status(400).json({ message: 'User ID or email is required' });
      }

      const userQuery = `
        SELECT *
          FROM user_details
         WHERE (user_id = $1 OR email = $1)
         LIMIT 1
      `;
      ({ rows } = await pool.query(userQuery, [userIdOrEmail]));

      if (rows.length === 0) {
        return res.status(400).json({ message: 'User not found' });
      }
    }

    const user = rows[0];

    // Argon2 verify (no decryption)
    if (!user.password_hash) {
      return res.status(400).json({ message: 'Password not set. Please reset.' });
    }
    const ok = await argon2.verify(user.password_hash, (password || '') + PEPPER);
    if (!ok) {
      return res.status(400).json({ message: 'Incorrect password' });
    }

    return res.json({
      message: 'Login successful',
      loginType: type === 'agent' ? 'Agent' : 'User',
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
        photo_url: user.photo_url,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
