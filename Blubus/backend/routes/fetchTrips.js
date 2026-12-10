// routes/fetchTrips.js  (DROP-IN)
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all cities for dropdown
router.get('/cities', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT city_name FROM src_dest_cities ORDER BY city_name'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching cities' });
  }
});

// Get trip details based on source, destination and date
router.post('/search', async (req, res) => {
  const { source, destination, travelDate } = req.body;
  try {
    const result = await pool.query(
      `
      SELECT
        td.*,

        COALESCE(bp.boarding_points, '[]'::json) AS boarding_points,
        COALESCE(dp.dropping_points, '[]'::json) AS dropping_points

      FROM trip_details td

      LEFT JOIN LATERAL (
        SELECT json_agg(
                 json_build_object('point', tsp.point, 'seq', tsp.seq)
                 ORDER BY tsp.seq
               ) AS boarding_points
        FROM trip_stop_points tsp
        WHERE tsp.trip_id = td.trip_id
          AND tsp.stop_type = 'BOARD'
      ) bp ON true

      LEFT JOIN LATERAL (
        SELECT json_agg(
                 json_build_object('point', tsp.point, 'seq', tsp.seq)
                 ORDER BY tsp.seq
               ) AS dropping_points
        FROM trip_stop_points tsp
        WHERE tsp.trip_id = td.trip_id
          AND tsp.stop_type = 'DROP'
      ) dp ON true

      WHERE upper(td.source_locn) = $1
        AND upper(td.dest_locn)   = $2
        AND td.departure_date     = $3

      ORDER BY td.departure_time
      `,
      [source, destination, travelDate]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching trip details' });
  }
});

// GET trip seat details by trip ID
router.get('/seats/:tripId', async (req, res) => {
  const tripId = req.params.tripId;
  try {
    const result = await pool.query(
      `SELECT seat_no, seat_status FROM trip_seat_details WHERE trip_id = $1`,
      [tripId]
    );
    res.json(result.rows); // [{seat_no: '1', seat_status: 'Booked'}, ...]
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching seat layout' });
  }
});

module.exports = router;
