// routes/addTrip.js  (drop-in replacement)
const express = require('express');
const router = express.Router();
const pool = require('../db');

function normalizePoints(input) {
  // Accepts array of { point, seq } (strings/numbers)
  // Returns cleaned array: [{ point: '...', seq: 1 }, ...]
  if (!Array.isArray(input)) return [];

  const cleaned = [];
  for (const row of input) {
    const pointRaw = row?.point ?? row?.boarding_point ?? row?.dropping_point ?? '';
    const seqRaw = row?.seq ?? row?.boarding_seq ?? row?.dropping_seq ?? '';

    const point = String(pointRaw).trim();
    if (!point) continue; // ignore empty rows

    if (point.length > 50) {
      throw new Error('POINT_TOO_LONG'); // handled below
    }

    // seq can be empty in UI while typing; for backend we require a valid number if point is provided
    const seqNum = Number(seqRaw);
    if (!Number.isInteger(seqNum) || seqNum < 0 || seqNum > 99) {
      throw new Error('SEQ_INVALID'); // handled below
    }

    cleaned.push({ point, seq: seqNum });
  }
  return cleaned;
}

router.post('/', async (req, res) => {
  const {
    service_no,
    reg_number,
    service_type,
    vehicle_make,
    vehicle_model,
    ac_coach,
    source_locn,
    dest_locn,
    stop_seq,
    departure_date,
    departure_time,
    arrival_date,
    arrival_time,
    total_seats,
    available_seats,
    price,

    // NEW
    boarding_points,
    dropping_points
  } = req.body || {};

  if (!source_locn || !dest_locn || !stop_seq || !departure_date || !departure_time || !arrival_date || !arrival_time) {
    return res.status(400).json({ message: 'Missing required fields' });
  }
  if (ac_coach && !['Y', 'N'].includes(ac_coach)) {
    return res.status(400).json({ message: 'ac_coach must be Y or N' });
  }

  // Build timestamps (same as your existing logic)
  const depTs = `${departure_date} ${departure_time}:00`;
  const arrTs = `${arrival_date} ${arrival_time}:00`;

  // Seats count safety
  const seatsCount =
    total_seats === undefined || total_seats === null || total_seats === ''
      ? 0
      : Number(total_seats);

  if (!Number.isFinite(seatsCount) || seatsCount < 0) {
    return res.status(400).json({ message: 'total_seats must be a valid number' });
  }

  // available seats default logic (same intent as your existing logic)
  const avail =
    available_seats === undefined || available_seats === null || available_seats === ''
      ? (total_seats ?? null)
      : available_seats;

  // Normalize/validate points
  let boardingClean = [];
  let droppingClean = [];
  try {
    boardingClean = normalizePoints(boarding_points);
    droppingClean = normalizePoints(dropping_points);
  } catch (e) {
    if (e.message === 'POINT_TOO_LONG') {
      return res.status(400).json({ message: 'Point must be max 50 characters' });
    }
    if (e.message === 'SEQ_INVALID') {
      return res.status(400).json({ message: 'Sequence must be an integer between 0 and 99' });
    }
    return res.status(400).json({ message: 'Invalid boarding/dropping points payload' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Insert into trip_details
    const tripSql = `
      INSERT INTO trip_details
      (
        trip_id, service_no, reg_number, service_type, vehicle_make, vehicle_model,
        ac_coach, source_locn, dest_locn, stop_seq,
        departure_date, departure_time, arrival_date, arrival_time,
        total_seats, available_seats, price
      )
      VALUES
      (
        nextval('trip_id_seq'), $1, $2, $3, $4, $5,
        $6, $7, $8, $9,
        $10::date, $11::timestamp, $12::date, $13::timestamp,
        $14, $15, $16
      )
      RETURNING trip_id
    `;

    const params = [
      service_no || null,
      reg_number || null,
      service_type || null,
      vehicle_make || null,
      vehicle_model || null,
      ac_coach || null,
      source_locn,
      dest_locn,
      Number(stop_seq),
      departure_date,
      depTs,
      arrival_date,
      arrTs,
      total_seats !== '' ? (total_seats === null || total_seats === undefined ? null : Number(total_seats)) : null,
      avail !== '' ? (avail === null || avail === undefined ? null : Number(avail)) : null,
      price !== '' ? (price === null || price === undefined ? null : Number(price)) : null
    ];

    const ins = await client.query(tripSql, params);
    const tripId = ins.rows[0].trip_id;

    // Insert seat records into trip_seat_details (same as your existing logic)
    const seatSql = `
      INSERT INTO trip_seat_details
      (trip_seat_id, trip_id, stop_seq, service_no, seat_no, seat_status)
      VALUES (nextval('trip_seat_id_seq'), $1, $2, $3, $4, 'Available')
    `;

    for (let i = 1; i <= seatsCount; i++) {
      await client.query(seatSql, [
        tripId,
        Number(stop_seq),
        service_no || null,
        i.toString()
      ]);
    }

    // NEW: Insert boarding/dropping points into trip_stop_points
    // Table columns assumed: (trip_id, stop_type, point, seq)
    const stopSql = `
      INSERT INTO trip_stop_points (trip_id, stop_type, point, seq)
      VALUES ($1, $2, $3, $4)
    `;

    for (const r of boardingClean) {
      await client.query(stopSql, [tripId, 'BOARD', r.point, r.seq]);
    }
    for (const r of droppingClean) {
      await client.query(stopSql, [tripId, 'DROP', r.point, r.seq]);
    }

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Trip created',
      trip: {
        trip_id: tripId,
        service_no,
        reg_number,
        service_type,
        vehicle_make,
        vehicle_model,
        ac_coach,
        source_locn,
        dest_locn,
        stop_seq: Number(stop_seq),
        departure_date,
        departure_time: depTs,
        arrival_date,
        arrival_time: arrTs,
        total_seats: total_seats !== '' ? Number(total_seats) : null,
        available_seats: avail !== '' ? Number(avail) : null,
        price: price !== '' ? Number(price) : null,

        // NEW: return what was stored
        boarding_points: boardingClean,
        dropping_points: droppingClean
      }
    });
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('POST /api/addTrip error:', e);
    return res.status(500).json({ message: 'internal_error' });
  } finally {
    client.release();
  }
});

module.exports = router;
