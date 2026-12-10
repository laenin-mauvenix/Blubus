// routes/loadTicketDetails.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * GET /api/loadTicketDetails/:bookingId/passengers
 * Returns passengers (ticket_details) for a booking
 */
router.get('/:bookingId/passengers', async (req, res) => {
  const { bookingId } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT ticket_id, passenger_name, seat_no, age, gender, ticket_status
         FROM ticket_details
        WHERE booking_id = $1
        ORDER BY ticket_id`,
      [bookingId]
    );
    res.json(rows || []);
  } catch (e) {
    console.error('GET /loadTicketDetails/:bookingId/passengers error:', e);
    res.status(500).json({ message: 'internal_error' });
  }
});

/**
 * POST /api/loadTicketDetails/:bookingId/cancel
 * Body:
 * {
 *   booking_id: number,
 *   trip_id: number,
 *   items: [{ ticket_id: number, seat_no: string }, ...]
 * }
 *
 * Performs:
 * 1) ticket_details.ticket_status = 'Cancelled' (for selected tickets)
 * 2) booking_details.booking_status = 'Partially Cancelled' or 'Cancelled'
 * 3) trip_seat_details.seat_status = 'Available' (for selected seats)
 * 4) trip_details.available_seats = available_seats + <# newly cancelled seats>
 *
 * Returns: { booking, passengers }
 */
router.post('/:bookingId/cancel', async (req, res) => {
  const { bookingId } = req.params;
  const { booking_id, trip_id, items } = req.body || {};

  if (!booking_id || String(booking_id) !== String(bookingId)) {
    return res.status(400).json({ message: 'booking_id mismatch or missing' });
  }
  if (!trip_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'trip_id and items[] are required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const ticketIds = items.map(x => Number(x.ticket_id)).filter(Boolean);
    const seatNos   = items.map(x => String(x.seat_no));

    // Validate & lock the selected tickets for this booking
    const lock = await client.query(
      `SELECT ticket_id, seat_no, COALESCE(ticket_status,'') AS ticket_status
         FROM ticket_details
        WHERE booking_id = $1
          AND ticket_id = ANY($2::bigint[])
          AND seat_no   = ANY($3::text[])
        FOR UPDATE`,
      [booking_id, ticketIds, seatNos]
    );
    if (lock.rowCount !== items.length) {
      throw new Error('Some selected tickets do not match this booking.');
    }

    // Count how many of the selected are actually transitioning to Cancelled (avoid double increments)
    const newlyCancellingCount = lock.rows.filter(r => r.ticket_status !== 'Cancelled').length;

    // 1) Cancel the chosen tickets (idempotent even if already Cancelled)
    await client.query(
      `UPDATE ticket_details
          SET ticket_status = 'Cancelled'
        WHERE booking_id = $1
          AND ticket_id = ANY($2::bigint[])
          AND seat_no   = ANY($3::text[])`,
      [booking_id, ticketIds, seatNos]
    );

    // 3) Free up the seats on the trip
    await client.query(
      `UPDATE trip_seat_details
          SET seat_status = 'Available'
        WHERE trip_id = $1
          AND seat_no = ANY($2::text[])`,
      [trip_id, seatNos]
    );

    // 4) Increase available_seats by the number of NEWLY cancelled seats
    if (newlyCancellingCount > 0) {
      await client.query(
        `UPDATE trip_details
            SET available_seats = COALESCE(available_seats, 0) + $2
          WHERE trip_id = $1`,
        [trip_id, newlyCancellingCount]
      );
      // If you have a capacity column and want to cap it, use:
      // `SET available_seats = LEAST(COALESCE(available_seats,0) + $2, total_seats)`
    }

    // 2) Determine new booking_status
    const { rows: totR } = await client.query(
      `SELECT COUNT(*)::int AS total FROM ticket_details WHERE booking_id = $1`,
      [booking_id]
    );
    const { rows: activeR } = await client.query(
      `SELECT COUNT(*)::int AS active
         FROM ticket_details
        WHERE booking_id = $1
          AND COALESCE(ticket_status,'') <> 'Cancelled'`,
      [booking_id]
    );

    const total = totR[0].total;
    const active = activeR[0].active;
    let newStatus = null;
    if (active === 0) newStatus = 'Cancelled';
    else if (active < total) newStatus = 'Partially Cancelled';

    if (newStatus) {
      await client.query(
        `UPDATE booking_details
            SET booking_status = $2
          WHERE booking_id = $1`,
        [booking_id, newStatus]
      );
    }

    // Return updated booking + all passengers
    const { rows: bR } = await client.query(
      `SELECT
         booking_id, trip_id, booking_status,
         source, destination, mobile_no, email_id,
         price_per_seat, total_cost,
         departure_date, departure_time,
         arrival_date, arrival_time,
         booked_date_time, service_no, ac_coach,
         registration_number, service_type, vehicle_make, vehicle_model,
         user_email_id, user_mobile_no, 
         boarding_point, dropping_point
       FROM booking_details
       WHERE booking_id = $1
       LIMIT 1`,
      [booking_id]
    );

    const { rows: pR } = await client.query(
      `SELECT ticket_id, passenger_name, seat_no, age, gender, ticket_status
         FROM ticket_details
        WHERE booking_id = $1
        ORDER BY ticket_id`,
      [booking_id]
    );

    await client.query('COMMIT');
    res.json({ booking: bR[0], passengers: pR });
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('POST /loadTicketDetails/:bookingId/cancel error:', e);
    res.status(400).json({ message: e.message || 'cancellation_failed' });
  } finally {
    client.release();
  }
});

module.exports = router;
