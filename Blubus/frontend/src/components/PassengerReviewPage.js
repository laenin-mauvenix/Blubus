import React from 'react';
//import axios from 'axios';
import api from "../api/axios";
import { useLocation, useNavigate } from 'react-router-dom';

function PassengerReviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { trip, contact, passengers } = location.state || {};

  if (!trip || !contact || !passengers) {
    navigate('/book-ticket');
    return null;
  }

  const parseAsISTWallClock = (v) => {
  if (!v) return null;

  if (v instanceof Date) {
    return Number.isFinite(v.getTime()) ? v : null;
  }

  let s = String(v);

  // If ISO UTC string, remove Z (treat as IST wall-clock)
  if (s.endsWith('Z')) s = s.replace('Z', '');

  // Normalize "YYYY-MM-DD HH:mm:ss" → ISO-like
  s = s.replace(' ', 'T');

  // Force IST offset if missing
  if (!/[+-]\d{2}:\d{2}$/.test(s)) s += '+05:30';

  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
};

const fmtDate = (ts) => {
  const d = parseAsISTWallClock(ts);
  return d
    ? new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
      }).format(d) // YYYY-MM-DD
    : '';
};

const fmtTime = (ts) => {
  const d = parseAsISTWallClock(ts);
  return d
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d)
    : '';
};


  const totalFare = Number(trip.price || 0) * passengers.length;

  const user = JSON.parse(sessionStorage.getItem('user') || 'null');

  const confirmBooking = async () => {
    try {
      const payload = { trip, contact, passengers, user };
      //const API_BASE_URL = '';
      //const res = await axios.post(`${API_BASE_URL}/api/bookings/confirm`, payload);
      const res = await api.post("/bookings/confirm", payload);
      navigate('/ticket-confirm', { state: res.data });
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Failed to confirm booking.');
    }
  };

  const CANVAS_WIDTH = 840;
  const shellStyle = {
    minHeight: '100vh',
    background: '#f2f4f8',
    padding: 24,
    overflowX: 'auto',
    overflowY: 'auto',
    touchAction: 'auto',
  };
  const canvasStyle = { width: CANVAS_WIDTH, margin: '0 auto' };
  const cardStyle = {
    background: '#fff',
    padding: 16,
    borderRadius: 8,
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
    border: '1px solid #e7eef6',
    marginBottom: 12,
  };

  return (
    <div style={shellStyle}>
      <div style={canvasStyle}>
        <h2 style={{ textAlign: 'center', margin: 0, marginBottom: 8 }}>Review & Confirm</h2>

        {/* Trip Summary */}
        <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
          <div><strong>Source:</strong> {trip.source_locn}</div>
          <div><strong>Destination:</strong> {trip.dest_locn}</div>

          <div><strong>Departure Date:</strong> {fmtDate(trip.departure_time)}</div>
          <div><strong>Arrival Date:</strong> {fmtDate(trip.arrival_time)}</div>

          <div><strong>Departure Time:</strong> {fmtTime(trip.departure_time)}</div>
          <div><strong>Arrival Time:</strong> {fmtTime(trip.arrival_time)}</div>

          <div><strong>Service No:</strong> {trip.service_no}</div>
          <div><strong>Registration Number:</strong> {trip.reg_number}</div>

          <div><strong>Service Type:</strong> {trip.service_type}</div>
          <div><strong>Price per Seat:</strong> {trip.price}</div>

          <div><strong>AC Coach:</strong> {trip.ac_coach}</div>
          <div><strong>Vehicle:</strong> {trip.vehicle_make} - {trip.vehicle_model}</div>
        </div>

        {/* Contact Summary + Boarding/Dropping */}
        <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 20px' }}>
          <div><strong>Boarding Point:</strong> {contact.boarding_point}</div>
          <div><strong>Dropping Point:</strong> {contact.dropping_point}</div>
          <div><strong>Mobile:</strong> {contact.mobile}</div>
          <div><strong>Email:</strong> {contact.email}</div>
        </div>

        {/* Passenger Summary */}
        <div style={{ ...cardStyle }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#0b73ff', color: '#fff' }}>
                <th style={{ textAlign: 'left', padding: 10 }}>Seat No</th>
                <th style={{ textAlign: 'left', padding: 10 }}>Full Name</th>
                <th style={{ textAlign: 'left', padding: 10 }}>Age</th>
                <th style={{ textAlign: 'left', padding: 10 }}>Gender</th>
              </tr>
            </thead>
            <tbody>
              {passengers.map((p) => (
                <tr key={p.seatNo} style={{ borderTop: '1px solid #e5e5e5' }}>
                  <td style={{ padding: 10 }}>{p.seatNo}</td>
                  <td style={{ padding: 10 }}>{p.fullName}</td>
                  <td style={{ padding: 10 }}>{p.age}</td>
                  <td style={{ padding: 10 }}>{p.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, fontWeight: 600 }}>
            Seats: {passengers.length} × {trip.price} = Total: {totalFare}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20 }}>
            <button
              type="button"
              onClick={confirmBooking}
              style={{
                backgroundColor: '#0b73ff',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >
              Confirm Booking
            </button>

            <button
              type="button"
              onClick={() => navigate(-1)}
              style={{
                backgroundColor: '#d9534f',
                color: '#fff',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 6,
                cursor: 'pointer',
              }}
            >
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PassengerReviewPage;
