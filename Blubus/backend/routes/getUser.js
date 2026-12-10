const express = require("express");
const router = express.Router();
const pool = require("../db");

router.get("/:userId", async (req, res) => {

    const { userId } = req.params;
	console.log(userId);

    try {

        const result = await pool.query(
            `
            SELECT
                first_name,
                last_name,
                dob,
                gender,
                address,
                mobile,
                email,
                user_id,
                user_role,
                photo_url,
                created_dttm,
                last_updated_dttm
            FROM user_details
            WHERE id = $1
            `,
            [userId]
        );
		console.log(result.data);
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json(result.rows[0]);

    } catch (err) {
		console.log("Id: ",userId);
        console.log("Database Error:", err.message);

        res.status(500).json({
            message: "Server Error"
        });

    }

});

module.exports = router;