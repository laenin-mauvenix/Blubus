// src/components/TicketCancelPage.js
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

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

const fmtDate = (v) => {
  const d = parseAsISTWallClock(v);
  return d
    ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d) // YYYY-MM-DD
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

export default function TicketCancelPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const user = location.state?.user || JSON.parse(sessionStorage.getItem('user'));
  const booking = location.state?.booking || null;
  const passengersFromState = location.state?.passengers || null;

  const [passengers, setPassengers] = useState(passengersFromState || []);
  const [loading, setLoading] = useState(!passengersFromState);
  const [err, setErr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState(() => new Set()); // ticket_id set
  const allIds = useMemo(() => passengers.map(p => p.ticket_id), [passengers]);
  const allSelected = useMemo(
    () => passengers.length > 0 && selected.size === passengers.length,
    [passengers, selected]
  );

  //const API_BASE_URL = `http://${window.location.hostname}:5000`;
  //const API_BASE_URL = '';

  useEffect(() => {
    if (!user) { navigate('/login'); return; }

    if (!passengersFromState) {
      (async () => {
        try {
          setLoading(true);
          setErr('');
          const { data } = await api.get(`/loadTicketDetails/${bookingId}/passengers`);
          setPassengers(data || []);
        } catch (e) {
          console.error(e);
          setErr('Failed to load passengers.');
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [user, bookingId, navigate, passengersFromState, api.defaults.baseURL]);

  const toggleOne = (ticketId) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(ticketId) ? next.delete(ticketId) : next.add(ticketId);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected(prev => {
      if (passengers.length === 0) return prev;
      return prev.size === passengers.length ? new Set() : new Set(allIds);
    });
  };

  const handleConfirmCancel = async () => {
    if (selected.size === 0) return;
    try {
      setSubmitting(true);
      setErr('');

      const CANCEL_API = `/loadTicketDetails/${bookingId}/cancel`;
      const payload = {
        booking_id: bookingId,
        trip_id: booking?.trip_id,
        items: passengers
          .filter(p => selected.has(p.ticket_id))
          .map(p => ({ ticket_id: p.ticket_id, seat_no: p.seat_no }))
      };

      const { data } = await api.post(CANCEL_API, payload);

      navigate(`/ticket-details/${bookingId}`, {
        state: { user, booking: data.booking },
        replace: true
      });
    } catch (e) {
      console.error(e);
      setErr('Cancellation failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  /* ===== Screen-only fixed canvas (match TicketDetailsPage) ===== */
  const CANVAS_WIDTH = 840;
  const GRID_COLS = '60px 90px 220px 70px 70px 90px 140px'; // fits within 840px canvas
  const COL_GAP = '12px';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f2f4f8',
        padding: 24,
        overflowX: 'auto',
        overflowY: 'auto',
        touchAction: 'auto'
      }}
    >
      <div style={{ width: CANVAS_WIDTH, margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', margin: 0 }}>BluBus</h1>
        <h2 style={{ textAlign: 'center', marginTop: 6 }}>Cancel Tickets</h2>

        {/* Summary (only if booking was passed via state) */}
        {booking && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px 24px',
              background: '#fff',
              padding: 16,
              borderRadius: 8,
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
              border: '1px solid #e7eef6',
              margin: '0 0 12px 0'
            }}
          >
            <div>
              <Line label="Booking ID" value={booking.booking_id} />
              <Line label="Source" value={booking.source} />
              <Line label="Departure Date" value={fmtDate(booking.departure_date || booking.departure_time)} />
              <Line label="Departure Time" value={fmtTime(booking.departure_time)} />
              <Line label="Service No" value={booking.service_no} />
              <Line label="Service Type" value={booking.service_type} />
              <Line label="AC Coach" value={booking.ac_coach} />
              <Line label="Trip No" value={booking.trip_id} />
              <Line label="Booked Date/Time" value={fmtDT(new Date())} />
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
        )}

        <h3 style={{ textAlign: 'center', marginTop: 8, marginBottom: 8 }}>
          Select passengers to cancel
        </h3>

        <div
          style={{
            background: '#fff',
            padding: 12,
            borderRadius: 8,
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
            border: '1px solid #e7eef6'
          }}
        >
          {/* header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: GRID_COLS,
              columnGap: COL_GAP,
              background: '#0b66d6',
              color: '#fff',
              padding: '10px 12px',
              fontWeight: 600,
              alignItems: 'center'
            }}
          >
            <div>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                aria-label="Select all"
              />
            </div>
            <div>Ticket ID</div>
            <div>Passenger Name</div>
            <div>Seat</div>
            <div>Age</div>
            <div>Gender</div>
            <div>Ticket Status</div>
          </div>

          {/* rows */}
          <div>
            {loading && <div style={{ padding: 12 }}>Loading…</div>}
            {!loading && err && <div style={{ padding: 12, color: 'red' }}>{err}</div>}

            {!loading && !err && passengers.map((p, i) => {
              const checked = selected.has(p.ticket_id);
              return (
                <div
                  key={p.ticket_id ?? i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: GRID_COLS,
                    columnGap: COL_GAP,
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderTop: '1px solid #e9eef6',
                    wordBreak: 'break-word'
                  }}
                >
                  <div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleOne(p.ticket_id)}
                      aria-label={`Select ticket ${p.ticket_id}`}
                    />
                  </div>
                  <div>{p.ticket_id}</div>
                  <div>{p.passenger_name}</div>
                  <div>{p.seat_no}</div>
                  <div>{p.age}</div>
                  <div>{p.gender}</div>
                  <div>{p.ticket_status}</div>
                </div>
              );
            })}

            {!loading && !err && passengers.length === 0 && (
              <div style={{ padding: 12 }}>No passenger records.</div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 16 }}>
          <button
            type="button"
            onClick={handleConfirmCancel}
            disabled={selected.size === 0 || submitting}
            style={{
              backgroundColor: selected.size === 0 ? '#9abcf9' : '#ef4444',
              color: '#fff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: 6,
              cursor: selected.size === 0 || submitting ? 'not-allowed' : 'pointer',
              minWidth: 180
            }}
          >
            {submitting ? 'Cancelling…' : 'Confirm Cancellation'}
          </button>

          <button
            type="button"
            onClick={() => navigate('/booking-history', { state: { user } })}
            style={{
              backgroundColor: '#6c757d',
              color: '#fff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: 6,
              cursor: 'pointer',
              minWidth: 120
            }}
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
