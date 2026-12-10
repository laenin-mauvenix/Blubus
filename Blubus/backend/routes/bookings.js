// routes/bookings.js  (DROP-IN)
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * Body:
 * {
 *   trip: {... from search result ...},
 *   contact: { email, mobile, boarding_point, dropping_point },
 *   passengers: [{ seatNo, fullName, age, gender }, ...],
 *   user: { email, mobile }   // optional
 * }
 */
router.post('/confirm', async (req, res) => {
  const client = await pool.connect();
  try {
    const { trip, contact, passengers, user } = req.body;

    if (!trip || !contact || !Array.isArray(passengers) || passengers.length === 0) {
      return res.status(400).json({ message: 'Invalid payload' });
    }

    // NEW: mandatory boarding/dropping
    if (!contact.boarding_point || !contact.dropping_point) {
      return res.status(400).json({ message: 'Boarding Point and Dropping Point are required' });
    }

    const tripId = trip.trip_id;
    const seatNos = passengers.map(p => String(p.seatNo));

    await client.query('BEGIN');

    // 1) Validate seats and lock them to avoid race conditions
    const seatLock = await client.query(
      `SELECT seat_no, seat_status
         FROM trip_seat_details
        WHERE trip_id = $1 AND seat_no = ANY($2::text[])
        FOR UPDATE`,
      [tripId, seatNos]
    );

    // Check that all requested seats exist and are not already booked
    const lockedMap = new Map(seatLock.rows.map(r => [String(r.seat_no), (r.seat_status || '').toLowerCase()]));
    for (const s of seatNos) {
      if (!lockedMap.has(s)) {
        throw new Error(`Seat ${s} not found for this trip`);
      }
      const status = lockedMap.get(s);
      if (['booked', 'y', '1', 'true'].includes(status)) {
        throw new Error(`Seat ${s} is already booked`);
      }
    }

    // 2) Update available_seats in trip_details (subtract booked count)
    await client.query(
      `UPDATE trip_details
          SET available_seats = GREATEST(available_seats - $2, 0)
        WHERE trip_id = $1`,
      [tripId, passengers.length]
    );

    // 3) Mark selected seats as Booked
    await client.query(
      `UPDATE trip_seat_details
          SET seat_status = 'Booked'
        WHERE trip_id = $1
          AND seat_no = ANY($2::text[])`,
      [tripId, seatNos]
    );

    // 4) Insert booking_details (use booking_id_seq)
    const totalCost = Number(trip.price || 0) * passengers.length;

    const bookingIns = await client.query(
      `INSERT INTO booking_details
        (
          booking_id, trip_id, booking_status,
          source, destination, mobile_no, email_id,
          price_per_seat, total_cost,
          departure_date, departure_time,
          arrival_date, arrival_time,
          booked_date_time, service_no, ac_coach,
          registration_number, service_type, vehicle_make, vehicle_model,
          user_email_id, user_mobile_no,

          -- NEW columns
          boarding_point, dropping_point
        )
       VALUES
        (
          nextval('booking_id_seq'), $1, 'Confirmed',
          $2, $3, $4, $5,
          $6, $7,
          $8::date, $9,
          $10::date, $11,
          now(), $12, $13,
          $14, $15, $16, $17,
          $18, $19,

          $20, $21
        )
       RETURNING booking_id`,
      [
        tripId,
        trip.source_locn, trip.dest_locn,
        contact.mobile, contact.email,
        trip.price, totalCost,
        // use timestamps for both date/time for consistency
        trip.departure_time, trip.departure_time,
        trip.arrival_time,   trip.arrival_time,
        trip.service_no, trip.ac_coach,
        trip.reg_number, trip.service_type, trip.vehicle_make, trip.vehicle_model,
        (user && user.email),
        (user && user.mobile),

        // NEW
        contact.boarding_point,
        contact.dropping_point
      ]
    );

    const bookingId = bookingIns.rows[0].booking_id;

    // 5) Insert ticket_details rows (use ticket_id_seq)
    const ticketRows = [];
    for (const p of passengers) {
      const t = await client.query(
        `INSERT INTO ticket_details
          (booking_id, ticket_id, passenger_name, seat_no, age, gender, ticket_status)
         VALUES
          ($1, nextval('ticket_id_seq'), $2, $3, $4, $5, 'Confirmed')
         RETURNING ticket_id`,
        [bookingId, p.fullName, String(p.seatNo), Number(p.age), p.gender]
      );
      ticketRows.push({ ticket_id: t.rows[0].ticket_id, ...p });
    }

    await client.query('COMMIT');

    return res.json({
      message: 'Booking confirmed',
      booking: {
        booking_id: bookingId,
        booking_status: "Confirmed",
        trip,
        contact, // includes boarding/dropping
        passengers: ticketRows,
        total_cost: totalCost,
        price_per_seat: trip.price
      }
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Confirm booking error:', err.message);
    return res.status(400).json({ message: err.message || 'Failed to confirm booking' });
  } finally {
    client.release();
  }
});

module.exports = router;
