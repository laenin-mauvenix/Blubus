// routes/deleteUser.js

const express = require('express');
const router = express.Router();
const pool = require('../db');

// DELETE USER
router.delete('/:userId', async (req, res) => {

  const { userId } = req.params;

  try {

    // Check user exists
    const result = await pool.query(
      `
      SELECT
        user_id,
        first_name,
        last_name,
        user_role
      FROM user_details
      WHERE user_id=$1
      `,
      [userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const user = result.rows[0];

    // Don't allow deleting Agents
    if ((user.user_role || "").toUpperCase() === "AGENT") {
      return res.status(403).json({
        message: "Agent account cannot be deleted."
      });
    }

    // Delete user
    await pool.query(
      `
      DELETE FROM user_details
      WHERE user_id=$1
      `,
      [userId]
    );

    return res.json({
      message: "User deleted successfully."
    });

  } catch (err) {

    console.error("DELETE USER ERROR:", err);

    return res.status(500).json({
      message: "Server error"
    });

  }

});

module.exports = router;