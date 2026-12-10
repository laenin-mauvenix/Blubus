import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function PassengerDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { trip, selectedSeats, user: navUser } = location.state || {};

  // resolve user: prefer nav; fallback to sessionStorage
  const resolvedUser = navUser || JSON.parse(sessionStorage.getItem('user') || 'null');

  const [contact, setContact] = useState({
    boarding_point: '',
    dropping_point: '',
    email: resolvedUser?.email || '',
    mobile: resolvedUser?.mobile || '',
  });

  const [passengers, setPassengers] = useState([]);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/;

  useEffect(() => {
    if (!trip || !selectedSeats || selectedSeats.length === 0) {
      navigate('/book-ticket');
      return;
    }
    const rows = selectedSeats.map((s) => ({
      seatNo: String(s),
      fullName: '',
      age: '',
      gender: '',
    }));
    setPassengers(rows);
  }, [trip, selectedSeats, navigate]);

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
  };

  const handlePassengerChange = (index, field, value) => {
    setPassengers((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Supports either:
  // trip.boarding_points = [{ point, seq }, ...]  OR  ["Majestic", "Silkboard"]
  const boardingOptions = useMemo(() => {
    const arr = trip?.boarding_points || [];
    return arr.map((x, i) => {
      if (typeof x === 'string') return { value: x, label: x, seq: i + 1 };
      return {
        value: x.point ?? x.boarding_point ?? '',
        label: `${x.seq ?? i + 1}. ${x.point ?? x.boarding_point ?? ''}`,
        seq: x.seq ?? i + 1,
      };
    }).filter(o => o.value);
  }, [trip]);

  const droppingOptions = useMemo(() => {
    const arr = trip?.dropping_points || [];
    return arr.map((x, i) => {
      if (typeof x === 'string') return { value: x, label: x, seq: i + 1 };
      return {
        value: x.point ?? x.dropping_point ?? '',
        label: `${x.seq ?? i + 1}. ${x.point ?? x.dropping_point ?? ''}`,
        seq: x.seq ?? i + 1,
      };
    }).filter(o => o.value);
  }, [trip]);

  useEffect(() => {
    // Default-select first option if present (only when empty)
    setContact((prev) => {
      const next = { ...prev };
      if (!next.boarding_point && boardingOptions.length > 0) next.boarding_point = boardingOptions[0].value;
      if (!next.dropping_point && droppingOptions.length > 0) next.dropping_point = droppingOptions[0].value;
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardingOptions.length, droppingOptions.length]);

  const submitBooking = (e) => {
    e.preventDefault();

    if (!contact.boarding_point || !contact.dropping_point) {
      alert('Please select Boarding Point and Dropping Point.');
      return;
    }

    if (!contact.mobile || !contact.email) {
      alert('Please enter mobile and email.');
      return;
    }
    if (!mobileRegex.test(contact.mobile)) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!emailRegex.test(contact.email)) {
      alert('Please enter a valid email address');
      return;
    }

    for (const p of passengers) {
      if (!p.fullName || !p.age || !p.gender) {
        alert('Please fill all passenger details.');
        return;
      }
    }

    navigate('/passenger-review', {
      state: {
        trip,
        contact,      // includes boarding_point, dropping_point
        passengers,
        selectedSeats,
      },
    });
  };

  if (!trip) return null;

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
        <h2 style={{ textAlign: 'center', margin: 0, marginBottom: 8 }}>Trip Details</h2>

        {/* Trip summary */}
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

        {/* ✅ Boarding/Dropping MUST be above the heading */}
        <div style={{ ...cardStyle }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Select Boarding & Dropping Points</div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ minWidth: 120 }}>Boarding Point:</span>
              <select
                name="boarding_point"
                value={contact.boarding_point}
                onChange={handleContactChange}
                required
                style={{ flex: 1, height: 32, padding: '4px 10px' }}
              >
                <option value="">Select</option>
                {boardingOptions.map((o) => (
                  <option key={`${o.value}-${o.seq}`} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ minWidth: 120 }}>Dropping Point:</span>
              <select
                name="dropping_point"
                value={contact.dropping_point}
                onChange={handleContactChange}
                required
                style={{ flex: 1, height: 32, padding: '4px 10px' }}
              >
                <option value="">Select</option>
                {droppingOptions.map((o) => (
                  <option key={`${o.value}-${o.seq}`} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <h3 style={{ textAlign: 'center', margin: 0, marginBottom: 12 }}>Enter Passenger Details</h3>

        <form onSubmit={submitBooking} style={{ margin: 0 }}>
          {/* Contact (mobile/email) */}
          <div style={{ ...cardStyle }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>Mobile:</span>
                <input
                  name="mobile"
                  value={contact.mobile}
                  onChange={handleContactChange}
                  placeholder="Enter mobile"
                  style={{ flex: 1, height: 20, padding: '4px 10px' }}
                />
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>Email ID:</span>
                <input
                  name="email"
                  value={contact.email}
                  onChange={handleContactChange}
                  placeholder="Enter email"
                  style={{ flex: 1, height: 20, padding: '4px 10px' }}
                />
              </label>
            </div>
          </div>

          {/* Passenger table */}
          <div style={{ ...cardStyle, padding: 12 }}>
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
                {passengers.map((p, idx) => (
                  <tr key={p.seatNo} style={{ borderTop: '1px solid #e5e5e5' }}>
                    <td style={{ padding: 10 }}>{p.seatNo}</td>
                    <td style={{ padding: 10 }}>
                      <input
                        value={p.fullName}
                        onChange={(e) => handlePassengerChange(idx, 'fullName', e.target.value)}
                        placeholder="Full Name"
                        style={{ width: '95%', height: 20, padding: '4px 8px' }}
                      />
                    </td>
                    <td style={{ padding: 10 }}>
                      <input
                        type="number"
                        min="1"
                        value={p.age}
                        onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)}
                        placeholder="Age"
                        style={{ width: '95%', height: 20, padding: '4px 8px' }}
                      />
                    </td>
                    <td style={{ padding: 10 }}>
                      <select
                        value={p.gender}
                        onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                        style={{ width: '100%', height: 30, padding: '4px 8px' }}
                      >
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 20 }}>
              <button
                type="submit"
                style={{
                  backgroundColor: '#0b73ff',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
              >
                Submit
              </button>
              <button
                type="button"
                style={{
                  backgroundColor: '#d9534f',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
                onClick={() => navigate(-1)}
              >
                Back
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PassengerDetailsPage;
