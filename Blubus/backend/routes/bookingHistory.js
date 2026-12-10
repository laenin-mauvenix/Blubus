// routes/bookings.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * GET /api/bookings?email=<email>&mobile=<mobile>
 * Returns all booking_details where user_email_id = email OR user_mobile_no = mobile
 * Ordered by booked_date_time DESC
 */
router.get('/', async (req, res) => {
  try {
    const email = (req.query.email || '').trim();
    const mobile = (req.query.mobile || '').trim();

    if (!email && !mobile) {
      return res.status(400).json({ message: 'email or mobile is required' });
    }

    const sql = `
      SELECT
        booking_id,
        trip_id,
        booking_status,
        source,
        destination,
        mobile_no,
        email_id,

        -- NEW: boarding/dropping
        boarding_point,
        dropping_point,

        price_per_seat,
        total_cost,
        departure_date,
        departure_time,
        arrival_date,
        arrival_time,
        booked_date_time,
        service_no,
        ac_coach,
        registration_number,
        service_type,
        vehicle_make,
        vehicle_model,
        user_email_id,
        user_mobile_no
      FROM booking_details
      WHERE ($1 <> '' AND user_email_id = $1)
         OR ($2 <> '' AND user_mobile_no = $2)
      ORDER BY booked_date_time DESC
    `;

    const { rows } = await pool.query(sql, [email, mobile]);
    return res.json(rows || []);
  } catch (err) {
    console.error('GET /api/bookings error:', err);
    return res.status(500).json({ message: 'internal_error' });
  }
});

/**
 * GET /api/bookings/:id
 * Returns a single booking by booking_id
 */
router.get('/:id', async (req, res) => {
  try {
    const bookingId = req.params.id;

    const sql = `
      SELECT
        booking_id,
        trip_id,
        booking_status,
        source,
        destination,
        mobile_no,
        email_id,

        -- NEW: boarding/dropping
        boarding_point,
        dropping_point,

        price_per_seat,
        total_cost,
        departure_date,
        departure_time,
        arrival_date,
        arrival_time,
        booked_date_time,
        service_no,
        ac_coach,
        registration_number,
        service_type,
        vehicle_make,
        vehicle_model,
        user_email_id,
        user_mobile_no
      FROM booking_details
      WHERE booking_id = $1
      LIMIT 1
    `;

    const { rows } = await pool.query(sql, [bookingId]);
    if (!rows.length) {
      return res.status(404).json({ message: 'not_found' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error('GET /api/bookings/:id error:', err);
    return res.status(500).json({ message: 'internal_error' });
  }
});

module.exports = router;
