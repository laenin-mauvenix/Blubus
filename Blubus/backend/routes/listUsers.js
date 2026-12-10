// routes/listUsers.js

const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET ALL USERS
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
	    id,
        first_name,
        last_name,
        user_id,
        dob,
        gender,
        address,
        mobile,
        email,
        user_role,
        created_dttm
      FROM user_details
      ORDER BY first_name ASC
    `);

    return res.json(rows);

  } catch (err) {
    console.error("GET USERS ERROR:", err);
    return res.status(500).json({
      message: "Server error"
    });
  }
});

module.exports = router;