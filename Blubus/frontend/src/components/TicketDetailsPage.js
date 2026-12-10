// src/components/TicketDetailsPage.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

const parseAsISTWallClock = (v) => {
  if (!v) return null;

  // Already a Date (e.g. new Date())
  if (v instanceof Date) {
    return Number.isFinite(v.getTime()) ? v : null;
  }

  let s = String(v);

  // Handle ISO UTC strings
  if (s.endsWith('Z')) s = s.replace('Z', '');

  // Normalize "YYYY-MM-DD HH:mm:ss" → ISO-like
  s = s.replace(' ', 'T');

  // Force IST offset if missing
  if (!/[+-]\d{2}:\d{2}$/.test(s)) s += '+05:30';

  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
};

const fmtDate = (v) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
      }).format(d) // YYYY-MM-DD
    : '';
};

const fmtTime = (v) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d)
    : '';
};

const fmtDT = (v) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(d)
    : '';
};

const toMs = (v) => {
  const d = parseAsISTWallClock(v);
  return d ? d.getTime() : null;
};


function Line({ label, value }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '150px 1fr',
      gap: 8,
      marginBottom: 8,
      wordBreak: 'break-word'
    }}>
      <div style={{ fontWeight: 700 }}>{label}:</div>
      <div>{value ?? ''}</div>
    </div>
  );
}

export default function TicketDetailsPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const user = location.state?.user || JSON.parse(sessionStorage.getItem('user'));
  const booking = location.state?.booking;

  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  //const API_BASE_URL = `http://${window.location.hostname}:5000`;
  //const API_BASE_URL = '';

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (!booking) { navigate('/booking-history', { state: { user } }); return; }

    (async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/loadTicketDetails/${bookingId}/passengers`);
        setPassengers(data || []);
      } catch (e) {
        console.error(e);
        setErr('Failed to load passengers.');
      } finally {
        setLoading(false);
      }
    })();
  }, [user, booking, bookingId, navigate]);

  if (!user || !booking) return null;

  const handleCancelTicket = () => {
    const status = String(booking?.booking_status || '').trim().toLowerCase();
    if (status === 'cancelled') { alert('Booking is already cancelled.'); return; }
    const now   = Date.now();
    const depTs = toMs(booking.departure_time) ?? toMs(booking.departure_date);
    const arrTs = toMs(booking.arrival_time)   ?? toMs(booking.arrival_date);
    if (arrTs !== null && arrTs <= now) { alert('Cannot cancel — this trip is already completed.'); return; }
    if (depTs !== null && depTs <= now) { alert('Cannot cancel — this trip has already started.'); return; }

    navigate(`/booking/${bookingId}/cancel`, { state: { user, booking, passengers } });
  };

  const CANVAS_WIDTH = 840;
  const styles = {
    shell: {
      minHeight: '100vh',
      background: '#f2f4f8',
      padding: 24,
      overflowX: 'auto',
      overflowY: 'auto',
      touchAction: 'auto'
    },
    canvas: { width: CANVAS_WIDTH, margin: '0 auto' },
    card: {
      background: '#fff',
      padding: 16,
      borderRadius: 8,
      boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
      border: '1px solid #e7eef6',
      margin: '0 0 12px 0'
    },
    twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' },
    tableHeader: {
      display: 'grid',
      gridTemplateColumns: '100px 1fr 70px 60px 80px 120px',
      columnGap: '16px',
      background: '#0b66d6', color: '#fff',
      padding: '10px 12px', fontWeight: 600
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '100px 1fr 70px 60px 80px 120px',
      columnGap: '16px',
      alignItems: 'center',
      padding: '10px 12px',
      borderTop: '1px solid #e9eef6',
      wordBreak: 'break-word'
    },
    actions: { display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }
  };

  return (
    <div className="td-shell" style={styles.shell}>
      {/* Print stylesheet */}
      <style>{`
        @media print {
          @page { size: auto; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .td-shell { min-height: auto !important; padding: 0 !important; background: #fff !important; }
          .td-canvas { width: 100% !important; margin: 0 !important; }
          .td-card { box-shadow: none !important; border: 1px solid #000 !important; background: #fff !important; margin-bottom: 8px !important; }
          .td-card:last-child { margin-bottom: 0 !important; break-after: avoid !important; page-break-after: avoid !important; }
          .td-h1, .td-h2, .td-h3 { margin: 0 0 6px 0 !important; text-align: center !important; }
          .td-actions { display: none !important; }
          .td-table-header { break-inside: avoid !important; page-break-inside: avoid !important; }
          .td-row { break-inside: avoid !important; page-break-inside: avoid !important; }
          .td-card, .td-row, .td-table-header { font-size: 12px !important; }
        }
      `}</style>

      <div className="td-canvas" style={styles.canvas}>
        <h1 className="td-h1" style={{ textAlign: 'center', margin: 0 }}>BluBus</h1>
        <h2 className="td-h2" style={{ textAlign: 'center', marginTop: 6 }}>Booking Details</h2>

        {/* Summary */}
        <div className="td-card" style={{ ...styles.card, ...styles.twoCol }}>
          <div>
            <Line label="Booking ID" value={booking.booking_id} />
            <Line label="Source" value={booking.source} />
            <Line label="Departure Date" value={fmtDate(booking.departure_date || booking.departure_time)} />
            <Line label="Departure Time" value={fmtTime(booking.departure_time)} />
            <Line label="Service No" value={booking.service_no} />
            <Line label="Service Type" value={booking.service_type} />
            <Line label="AC Coach" value={booking.ac_coach} />
            <Line label="Trip No" value={booking.trip_id} />
            <Line label="Booked Date/Time" value={fmtDT(booking.booked_date_time)} />
          </div>
          <div>
            <Line label="Booking Status" value={booking.booking_status} />
            <Line label="Destination" value={booking.destination} />
            <Line label="Arrival Date" value={fmtDate(booking.arrival_date || booking.arrival_time)} />
            <Line label="Arrival Time" value={fmtTime(booking.arrival_time)} />
            <Line label="Reg. Number" value={booking.registration_number} />
            <Line label="Price per Seat" value={booking.price_per_seat} />
            <Line label="Total Cost" value={booking.total_cost} />
            <Line label="Vehicle" value={`${booking.vehicle_make} - ${booking.vehicle_model}`} />
          </div>
        </div>

        {/* Contact (UPDATED: includes boarding/dropping) */}
        <div
          className="td-card"
          style={{
            ...styles.card,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px 20px'
          }}
        >
          <div><strong>Boarding Point:</strong> {booking.boarding_point || ''}</div>
          <div><strong>Dropping Point:</strong> {booking.dropping_point || ''}</div>          
          <div><strong>Mobile:</strong> {booking.mobile_no}</div>
          <div><strong>Email:</strong> {booking.email_id}</div>
        </div>

        <h3 className="td-h3" style={{ textAlign: 'center', marginTop: 8, marginBottom: 8 }}>Passenger Details</h3>

        <div className="td-card" style={{ ...styles.card, padding: 0 }}>
          {/* header */}
          <div className="td-table-header" style={styles.tableHeader}>
            <div>Ticket ID</div>
            <div>Passenger Name</div>
            <div>Seat</div>
            <div>Age</div>
            <div>Gender</div>
            <div>Status</div>
          </div>

          {/* rows */}
          <div>
            {loading && <div style={{ padding: 12 }}>Loading…</div>}
            {!loading && err && <div style={{ padding: 12, color: 'red' }}>{err}</div>}
            {!loading && !err && passengers.map((p, i) => (
              <div key={p.ticket_id ?? i} className="td-row" style={styles.row}>
                <div>{p.ticket_id}</div>
                <div>{p.passenger_name}</div>
                <div>{p.seat_no}</div>
                <div>{p.age}</div>
                <div>{p.gender}</div>
                <div>{p.ticket_status}</div>
              </div>
            ))}
            {!loading && !err && passengers.length === 0 && (
              <div style={{ padding: 12 }}>No passenger records.</div>
            )}
          </div>
        </div>

        {/* Actions (hidden in print) */}
        <div className="td-actions" style={styles.actions}>
          <button
            type="button"
            onClick={() => window.print()}
            style={{ backgroundColor: '#0b73ff', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 6, cursor: 'pointer' }}
          >
            Print
          </button>
          <button
            onClick={handleCancelTicket}
            style={{ padding: '10px 18px', backgroundColor: '#0b73ff', color: '#fff', borderRadius: 6, cursor: 'pointer', border: '1px solid #c7d6ee' }}
          >
            Cancel Ticket
          </button>
          <button
            type="button"
            onClick={() => navigate('/booking-history', { state: { user } })}
            style={{ backgroundColor: '#6c757d', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 6, cursor: 'pointer' }}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
