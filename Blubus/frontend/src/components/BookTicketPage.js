// src/components/BookTicketPage.js
import React, { useState, useEffect } from 'react';
//import axios from 'axios';
import api from "../api/axios";
import { useNavigate } from 'react-router-dom';
import SeatLayout from './SeatLayout';

const CANVAS_WIDTH = 1440; // fixed canvas so small screens/zoom use scrollbars

// column widths add up to ~1,230px; remaining space is padding/margins
const COL_WIDTHS = {
  select: 80,
  serviceNo: 120,
  serviceType: 160,
  acCoach: 100,
  depDate: 140,
  depTime: 140,
  totalSeats: 120,
  availSeats: 140,
  price: 100,
};

const parseAsISTWallClock = (value) => {
  if (!value) return null;

  let s = String(value);

  // If backend sends ISO with Z (UTC), treat it as IST wall-clock by removing Z
  // and forcing +05:30 offset.
  if (s.endsWith('Z')) {
    s = s.replace('Z', ''); // remove UTC marker
  }

  // Normalize "YYYY-MM-DD HH:mm:ss" -> "YYYY-MM-DDTHH:mm:ss"
  s = s.replace(' ', 'T');

  // If string has no timezone offset, force IST
  if (!/[+-]\d{2}:\d{2}$/.test(s)) {
    s += '+05:30';
  }

  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

const formatISTDate = (value) => {
  const d = parseAsISTWallClock(value);
  if (!d) return '';
  // YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
};

const formatISTTime = (value) => {
  const d = parseAsISTWallClock(value);
  if (!d) return '';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
};

function BookTicketPage() {
  const [cities, setCities] = useState([]);
  const [formData, setFormData] = useState({ source: '', destination: '', travelDate: '' });
  const [trips, setTrips] = useState([]);
  const [selectedTripIndex, setSelectedTripIndex] = useState(null);
  const [showLayout, setShowLayout] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const navigate = useNavigate();

  //const API_BASE_URL = `http://${window.location.hostname}:5000`;
  //const API_BASE_URL = '';

  // === ADDED: type-ahead dropdown state (only for source/destination) ===
  const [sourceQuery, setSourceQuery] = useState('');
  const [destinationQuery, setDestinationQuery] = useState('');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);

  useEffect(() => {
    const fetchCities = async () => {
      try {
        //const response = await axios.get(`${API_BASE_URL}/api/fetchTrips/cities`);
        const response = await api.get("/fetchTrips/cities");
        setCities(response.data);
      } catch (error) {
        console.error('Error fetching cities:', error);
      }
    };
    fetchCities();
  }, []);

  // === ADDED: keep typed query in sync if formData changes (e.g., back/restore) ===
  useEffect(() => {
    if (formData.source && sourceQuery !== formData.source) setSourceQuery(formData.source);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.source]);

  useEffect(() => {
    if (formData.destination && destinationQuery !== formData.destination) setDestinationQuery(formData.destination);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.destination]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post("/fetchTrips/search", formData);
      setTrips(response.data);
      setSelectedTripIndex(null);
      setShowLayout(false);
      setSelectedSeats([]);
    } catch (error) {
      console.error('Error searching trips:', error);
    }
  };

  const handleProceed = (tripId, seats) => {
    const trip = trips.find((t) => t.trip_id === tripId);
    if (!trip) return;
    if (!seats || seats.length === 0) {
      alert('Please select at least one seat.');
      return;
    }
    const user = JSON.parse(sessionStorage.getItem('user') || 'null');
    navigate('/passenger-details', { state: { trip, selectedSeats: seats, user } });
  };

  const thStyle = (w) => ({
    width: w,
    maxWidth: w,
    minWidth: w,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    padding: '12px 16px',
    textAlign: 'left',
  });

  const tdStyle = (w) => ({
    width: w,
    maxWidth: w,
    minWidth: w,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    padding: '14px 20px',
  });

  // === ADDED: starts-with filtering (case-insensitive) ===
  const filteredSourceCities = cities.filter((c) =>
    (c.city_name || '').toLowerCase().startsWith((sourceQuery || '').toLowerCase())
  );

  const filteredDestinationCities = cities.filter((c) =>
    (c.city_name || '').toLowerCase().startsWith((destinationQuery || '').toLowerCase())
  );

  // === ADDED: common style (kept identical to your <select> styles) ===
  const dropdownControlStyle = {
    height: '40px',
    padding: '0 10px',
    borderRadius: '8px',
    border: '1px solid #ccc',
    fontSize: '14px',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f0f9ff',
        padding: 24,
        overflowX: 'auto',
        overflowY: 'auto',
        touchAction: 'auto', // allow pinch-zoom & gestures
      }}
    >
      {/* Fixed-width canvas: preserves your pixel-perfect layout */}
      <div style={{ width: CANVAS_WIDTH, margin: '0 auto' }}>
        {/* ==== CENTERED HERO BLOCK ==== */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center', // << center horizontally
            gap: 12,
            margin: '0 auto 20px auto',
          }}
        >
          <h2 style={{ margin: 0, textAlign: 'center' }}>Book Your Ticket</h2>

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'inline-flex', // keeps the row tight
              alignItems: 'center',
              justifyContent: 'center', // << center the controls row
              gap: 15,
            }}
          >
            {/* ===== CHANGED ONLY THIS CONTROL: Source (type-ahead dropdown) ===== */}
            <div style={{ position: 'relative' }}>
              <input
                name="source"
                value={sourceQuery}
                onChange={(e) => {
                  const v = e.target.value;
                  setSourceQuery(v);
                  setFormData({ ...formData, source: v }); // keep existing submit behavior
                  setShowSourceDropdown(true);
                }}
                onFocus={() => setShowSourceDropdown(true)}
                onBlur={() => {
                  // small delay so click on list item works before blur hides it
                  setTimeout(() => setShowSourceDropdown(false), 120);
                }}
                required
                placeholder="Select Source"
                style={dropdownControlStyle}
              />

              {showSourceDropdown && sourceQuery && (
                <div
                  style={{
                    position: 'absolute',
                    top: 42,
                    left: 0,
                    right: 0,
                    background: '#fff',
                    border: '1px solid #ccc',
                    borderRadius: 8,
                    maxHeight: 220,
                    overflowY: 'auto',
                    zIndex: 999,
                  }}
                >
                  {filteredSourceCities.length === 0 ? (
                    <div style={{ padding: '8px 10px' }}>No matches</div>
                  ) : (
                    filteredSourceCities.map((c, idx) => (
                      <div
                        key={idx}
                        onMouseDown={(e) => {
                          // prevents input blur from firing before selection
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setSourceQuery(c.city_name);
                          setFormData({ ...formData, source: c.city_name });
                          setShowSourceDropdown(false);
                        }}
                        style={{
                          padding: '8px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        {c.city_name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* ===== CHANGED ONLY THIS CONTROL: Destination (type-ahead dropdown) ===== */}
            <div style={{ position: 'relative' }}>
              <input
                name="destination"
                value={destinationQuery}
                onChange={(e) => {
                  const v = e.target.value;
                  setDestinationQuery(v);
                  setFormData({ ...formData, destination: v }); // keep existing submit behavior
                  setShowDestinationDropdown(true);
                }}
                onFocus={() => setShowDestinationDropdown(true)}
                onBlur={() => {
                  setTimeout(() => setShowDestinationDropdown(false), 120);
                }}
                required
                placeholder="Select Destination"
                style={dropdownControlStyle}
              />

              {showDestinationDropdown && destinationQuery && (
                <div
                  style={{
                    position: 'absolute',
                    top: 42,
                    left: 0,
                    right: 0,
                    background: '#fff',
                    border: '1px solid #ccc',
                    borderRadius: 8,
                    maxHeight: 220,
                    overflowY: 'auto',
                    zIndex: 999,
                  }}
                >
                  {filteredDestinationCities.length === 0 ? (
                    <div style={{ padding: '8px 10px' }}>No matches</div>
                  ) : (
                    filteredDestinationCities.map((c, idx) => (
                      <div
                        key={idx}
                        onMouseDown={(e) => {
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setDestinationQuery(c.city_name);
                          setFormData({ ...formData, destination: c.city_name });
                          setShowDestinationDropdown(false);
                        }}
                        style={{
                          padding: '8px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        {c.city_name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <input
              type="date"
              name="travelDate"
              value={formData.travelDate}
              onChange={handleChange}
              required
              min={new Date().toISOString().split('T')[0]}
              style={{
                height: '40px', // increase height
                padding: '0 10px', // add horizontal padding
                borderRadius: '8px', // rounded corners
                border: '1px solid #ccc',
                fontSize: '14px', // make text slightly larger
              }}
            />

            <button
              type="submit"
              style={{
                backgroundColor: '#007BFF',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: 5,
                cursor: 'pointer',
              }}
            >
              Search
            </button>
          </form>

          {/* Center the "no results" text under the form */}
          {trips.length === 0 && (
            <div style={{ textAlign: 'center', width: '100%' }}>
              No trips found for the selected criteria.
            </div>
          )}
        </div>

        {/* ==== RESULTS TABLE ==== */}
        {trips.length > 0 && (
          <div
            style={{
              background: 'white',
              borderRadius: 8,
              boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
              overflow: 'hidden', // table edges crisp; scrolling handled by outer wrapper
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                tableLayout: 'fixed', // enforce fixed widths
              }}
            >
              <thead style={{ backgroundColor: '#007BFF', color: 'white' }}>
                <tr>
                  <th style={thStyle(COL_WIDTHS.select)}>Select</th>
                  <th style={thStyle(COL_WIDTHS.serviceNo)}>Service No</th>
                  <th style={thStyle(COL_WIDTHS.serviceType)}>Service Type</th>
                  <th style={thStyle(COL_WIDTHS.acCoach)}>AC Coach</th>
                  <th style={thStyle(COL_WIDTHS.depDate)}>Departure Date</th>
                  <th style={thStyle(COL_WIDTHS.depTime)}>Departure Time</th>
                  <th style={thStyle(COL_WIDTHS.totalSeats)}>Total Seats</th>
                  <th style={thStyle(COL_WIDTHS.availSeats)}>Available Seats</th>
                  <th style={thStyle(COL_WIDTHS.price)}>Price</th>
                </tr>
              </thead>

              <tbody>
                {trips.map((trip, index) => (
                  <React.Fragment key={trip.trip_id}>
                    <tr style={{ borderTop: '1px solid #e9eef6' }}>
                      <td style={tdStyle(COL_WIDTHS.select)}>
                        <input
                          type="radio"
                          name="tripSelect"
                          onChange={() => {
                            setSelectedTripIndex(index);
                            setShowLayout(false);
                            setSelectedSeats([]);
                          }}
                        />
                      </td>
                      <td style={tdStyle(COL_WIDTHS.serviceNo)}>{trip.service_no}</td>
                      <td style={tdStyle(COL_WIDTHS.serviceType)}>{trip.service_type}</td>
                      <td style={tdStyle(COL_WIDTHS.acCoach)}>{trip.ac_coach}</td>
                      <td style={tdStyle(COL_WIDTHS.depDate)}>{formatISTDate(trip.departure_time)}</td>
                      <td style={tdStyle(COL_WIDTHS.depTime)}>{formatISTTime(trip.departure_time)}</td>
                      <td style={tdStyle(COL_WIDTHS.totalSeats)}>{trip.total_seats}</td>
                      <td style={tdStyle(COL_WIDTHS.availSeats)}>{trip.available_seats}</td>
                      <td style={tdStyle(COL_WIDTHS.price)}>{trip.price}</td>
                    </tr>

                    {selectedTripIndex === index && (
                      <>
                        {/* DETAILS ROW */}
                        <tr>
                          <td colSpan={9} style={{ padding: 0 }}>
                            <div
                              style={{
                                padding: 16,
                                backgroundColor: '#f0f9f0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 12,
                              }}
                            >
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 50, height: 30 }}>
                                <span>
                                  <strong>Registration Number:</strong> {trip.reg_number}
                                </span>
                                <span>
                                  <strong>Vehicle Make:</strong> {trip.vehicle_make}
                                </span>
                                <span>
                                  <strong>Vehicle Model:</strong> {trip.vehicle_model}
                                </span>
                                <span>
                                  <strong>Arrival Date:</strong> {formatISTDate(trip.arrival_time)}
                                </span>
                                <span>
                                  <strong>Arrival Time:</strong> {formatISTTime(trip.arrival_time)}
                                </span>
                              </div>

                              <button
                                style={{
                                  backgroundColor: '#007BFF',
                                  color: 'white',
                                  border: 'none',
                                  padding: '10px 20px',
                                  borderRadius: 5,
                                  cursor: 'pointer',
                                }}
                                onClick={() => setShowLayout((v) => !v)}
                              >
                                {showLayout ? 'Hide Layout' : 'Show Layout'}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* LAYOUT ROW */}
                        {showLayout && (
                          <tr>
                            <td colSpan={9} style={{ padding: 16 }}>
                              <SeatLayout tripId={trip.trip_id} onSeatSelect={(seats) => setSelectedSeats(seats)} />
                              <div style={{ display: 'flex', justifyContent: 'center' }}>
                                <button
                                  style={{
                                    marginTop: 20,
                                    backgroundColor: '#007BFF',
                                    color: 'white',
                                    border: 'none',
                                    padding: '10px 20px',
                                    borderRadius: 5,
                                    cursor: 'pointer',
                                  }}
                                  onClick={() => handleProceed(trip.trip_id, selectedSeats)}
                                >
                                  Proceed to book ticket
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookTicketPage;
