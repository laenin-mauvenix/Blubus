// src/components/AddTripPage.js
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

export default function AddTripPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const user =
    location.state?.user || JSON.parse(sessionStorage.getItem('user'));
  const role = (user && (user.role || user.user_role)) || ''; // normalize role

  // ---- Hooks MUST be declared before any early return ----
  const [form, setForm] = useState({
    service_no: '',
    reg_number: '',
    service_type: '',
    vehicle_make: '',
    vehicle_model: '',
    ac_coach: 'N', // Y or N
    source_locn: '',
    dest_locn: '',
    stop_seq: '',
    departure_date: '', // YYYY-MM-DD
    departure_time: '', // HH:MM (24h)
    arrival_date: '',   // YYYY-MM-DD
    arrival_time: '',   // HH:MM (24h)
    total_seats: '',
    available_seats: '',
    price: '',

    boarding_points: [{ point: '', seq: '' }],
    dropping_points: [{ point: '', seq: '' }],
  });

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  // Gate: only Agents can access — keep redirects in an effect
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (role !== 'Agent') {
      navigate('/home', { state: { user } });
    }
  }, [user, role, navigate]);

  // It's OK to return here (AFTER hooks are declared)
  if (!user || role !== 'Agent') return null;

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // ===== Boarding/Dropping dynamic handlers =====
  const updatePointRow = (key, idx, field, value) => {
    setForm((f) => {
      const rows = Array.isArray(f[key]) ? [...f[key]] : [];
      const row = { ...(rows[idx] || { point: '', seq: '' }) };

      if (field === 'point') {
        row.point = value.slice(0, 50); // max 50 chars
      } else if (field === 'seq') {
        // allow empty (user typing), else numeric 0-99
        if (value === '') {
          row.seq = '';
        } else {
          const num = Number(value);
          if (Number.isNaN(num)) return f;
          row.seq = Math.max(0, Math.min(99, num)).toString();
        }
      }

      rows[idx] = row;
      return { ...f, [key]: rows };
    });
  };

  const addPointRow = (key) => {
    setForm((f) => ({
      ...f,
      [key]: [...(Array.isArray(f[key]) ? f[key] : []), { point: '', seq: '' }],
    }));
  };

  const removePointRow = (key, idx) => {
    setForm((f) => {
      const rows = Array.isArray(f[key]) ? [...f[key]] : [];
      if (rows.length <= 1) return f; // keep at least 1 row
      rows.splice(idx, 1);
      return { ...f, [key]: rows };
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setOk('');

    // Required fields
    const required = [
      'source_locn',
      'dest_locn',
      'stop_seq',
      'departure_date',
      'departure_time',
      'arrival_date',
      'arrival_time'
    ];
    for (const k of required) {
      if (!String(form[k]).trim()) {
        setErr(`Please fill ${k.replaceAll('_', ' ')}`);
        return;
      }
    }

    // Basic validations
    if (!/^[YN]$/.test(form.ac_coach)) {
      setErr('ac_coach must be Y or N');
      return;
    }
    if (form.stop_seq !== '' && isNaN(Number(form.stop_seq))) {
      setErr('stop_seq must be a number');
      return;
    }
    if (form.total_seats !== '' && isNaN(Number(form.total_seats))) {
      setErr('total_seats must be a number');
      return;
    }
    if (form.available_seats !== '' && isNaN(Number(form.available_seats))) {
      setErr('available_seats must be a number');
      return;
    }
    if (form.price !== '' && isNaN(Number(form.price))) {
      setErr('price must be a number');
      return;
    }

    // sequence must be numeric if provided
    const seqBad = (rows) =>
      rows?.some((r) => r?.seq !== '' && (r?.seq === null || Number.isNaN(Number(r.seq))));
    if (seqBad(form.boarding_points)) {
      setErr('Boarding Points: sequence must be a number (0-99)');
      return;
    }
    if (seqBad(form.dropping_points)) {
      setErr('Dropping Points: sequence must be a number (0-99)');
      return;
    }

    //const API_BASE_URL = '';

    try {
      setSaving(true);

      const payload = { ...form };
      //const { data } = await axios.post(`${API_BASE_URL}/api/addTrip`, payload);
      const { data } = await api.post("/addTrip", payload);

      setOk(`Trip created. Trip ID: ${data?.trip?.trip_id ?? ''}`);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Failed to create trip');
    } finally {
      setSaving(false);
    }
  };

  const field = (label, name, props = {}) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={name} style={{ fontWeight: 600 }}>{label}</label>
      <input
        id={name}
        name={name}
        value={form[name]}
        onChange={onChange}
        style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 6 }}
        {...props}
      />
    </div>
  );

  const pointsSection = (title, key) => (
    <div style={{ gridColumn: '1 / -1' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ fontWeight: 700, fontSize: 14 }}>{title}</div>
        <button
          type="button"
          onClick={() => addPointRow(key)}
          style={{
            background: '#17a2b8',
            color: '#fff',
            border: 'none',
            padding: '8px 14px',
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          + Add More
        </button>
      </div>

      <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {(form[key] || []).map((row, idx) => (
          <div
            key={`${key}_${idx}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 120px 110px',
              gap: 12,
              alignItems: 'end',
              padding: 12,
              border: '1px solid #e7eef6',
              borderRadius: 8,
              background: '#fbfdff',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 600 }}>
                {title === 'Boarding Points' ? 'Boarding Point' : 'Dropping Point'} #{idx + 1}
              </label>
              <input
                value={row?.point ?? ''}
                onChange={(e) => updatePointRow(key, idx, 'point', e.target.value)}
                maxLength={50}
                placeholder="Enter location"
                style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontWeight: 600 }}>Sequence</label>
              <input
                value={row?.seq ?? ''}
                onChange={(e) => updatePointRow(key, idx, 'seq', e.target.value)}
                type="number"
                inputMode="numeric"
                min={0}
                max={99}
                placeholder="0-99"
                style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => removePointRow(key, idx)}
                disabled={(form[key] || []).length <= 1}
                style={{
                  background: (form[key] || []).length <= 1 ? '#cbd5e1' : '#dc3545',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 14px',
                  borderRadius: 6,
                  cursor: (form[key] || []).length <= 1 ? 'not-allowed' : 'pointer',
                  fontWeight: 600,
                }}
                title={(form[key] || []).length <= 1 ? 'At least one row required' : 'Remove'}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  /* ===== LAYOUT ONLY ===== */
  const CANVAS_WIDTH = 840;
  const shellStyle = {
    minHeight: '100vh',
    background: '#f0f8ff',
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
  };

  return (
    <div style={shellStyle}>
      <div style={canvasStyle}>
        <h2 style={{ textAlign: 'center', margin: 0, marginBottom: 12 }}>
          Enter Trip Details
        </h2>

        <form onSubmit={onSubmit} style={{ ...cardStyle }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px 24px',
            }}
          >
            {field('Service No', 'service_no')}
            {field('Registration Number', 'reg_number')}
            {field('Service Type', 'service_type')}
            {field('Vehicle Make', 'vehicle_make')}
            {field('Vehicle Model', 'vehicle_model')}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="ac_coach" style={{ fontWeight: 600 }}>
                AC Coach (Y/N)
              </label>
              <select
                id="ac_coach"
                name="ac_coach"
                value={form.ac_coach}
                onChange={onChange}
                style={{ padding: 10, border: '1px solid #cbd5e1', borderRadius: 6 }}
              >
                <option value="Y">Y</option>
                <option value="N">N</option>
              </select>
            </div>

            {field('Source', 'source_locn', { required: true })}
            {field('Destination', 'dest_locn', { required: true })}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="departure_date" style={{ fontWeight: 600 }}>
                Departure Date
              </label>
              <input
                type="date"
                id="departure_date"
                name="departure_date"
                value={form.departure_date}
                onChange={onChange}
                required
                style={{ height: '33px', borderRadius: 7, fontSize: '16px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="departure_time" style={{ fontWeight: 600 }}>
                Departure Time (24h)
              </label>
              <input
                type="time"
                id="departure_time"
                name="departure_time"
                value={form.departure_time}
                onChange={onChange}
                required
                style={{ height: '33px', borderRadius: 7, fontSize: '16px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="arrival_date" style={{ fontWeight: 600 }}>
                Arrival Date
              </label>
              <input
                type="date"
                id="arrival_date"
                name="arrival_date"
                value={form.arrival_date}
                onChange={onChange}
                required
                style={{ height: '33px', borderRadius: 7, fontSize: '16px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="arrival_time" style={{ fontWeight: 600 }}>
                Arrival Time (24h)
              </label>
              <input
                type="time"
                id="arrival_time"
                name="arrival_time"
                value={form.arrival_time}
                onChange={onChange}
                required
                style={{ height: '33px', borderRadius: 7, fontSize: '16px' }}
              />
            </div>

            {field('Stop Seq', 'stop_seq', { type: 'number', inputMode: 'numeric', required: true })}
            {field('Total Seats', 'total_seats', { type: 'number', inputMode: 'numeric' })}
            {field('Available Seats', 'available_seats', { type: 'number', inputMode: 'numeric', placeholder: 'Defaults to Total Seats' })}
            {field('Price', 'price', { type: 'number', step: '0.01', inputMode: 'decimal' })}

            {/* Boarding/Dropping sections */}
            {pointsSection('Boarding Points', 'boarding_points')}
            {pointsSection('Dropping Points', 'dropping_points')}

            {/* ✅ MOVED: error/success message goes here (near buttons) */}
            {err && <div style={{ gridColumn: '1 / -1', color: 'red', textAlign: 'center' }}>{err}</div>}
            {ok && <div style={{ gridColumn: '1 / -1', color: 'green', textAlign: 'center' }}>{ok}</div>}

            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 12, justifyContent: 'center', marginTop: 8 }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  background: '#1677ff',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 22px',
                  borderRadius: 6,
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? 'Saving…' : 'Save Trip'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/book-ticket', { state: { user } })}
                style={{
                  background: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  padding: '10px 22px',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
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
