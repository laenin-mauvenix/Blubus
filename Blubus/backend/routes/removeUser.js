const express = require('express');
const router = express.Router();
const pool = require('../db');

// DELETE USER BY EMAIL
router.post('/', async (req, res) => {
  const { email } = req.body;

  try {
    if (!email || email.trim() === '') {
      return res.status(400).json({
        message: 'Email is required'
      });
    }

    // Check whether user exists
    const userResult = await pool.query(
      `SELECT user_id, first_name, last_name, user_role
         FROM user_details
        WHERE LOWER(email) = LOWER($1)
        LIMIT 1`,
      [email]
    );

    if (userResult.rowCount === 0) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const user = userResult.rows[0];

    // Prevent deleting agents
    if ((user.user_role || '').toUpperCase() === 'AGENT') {
      return res.status(403).json({
        message: 'Agent accounts cannot be removed'
      });
    }

    // Delete user
    await pool.query(
      `DELETE FROM user_details
        WHERE LOWER(email) = LOWER($1)`,
      [email]
    );

    return res.json({
      message: 'User removed successfully',
      deletedUser: {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email
      }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Server error'
    });
  }
});

module.exports = router;