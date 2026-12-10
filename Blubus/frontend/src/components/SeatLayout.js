import React, { useEffect, useState } from 'react';
//import axios from 'axios';
import api from "../api/axios";

/**
 * Props:
 *  - tripId: number | string
 *  - onSeatSelect: (string[]) => void
 */
const SeatLayout = ({ tripId, onSeatSelect }) => {
  const [seatStatusMap, setSeatStatusMap] = useState({}); // { "21": "Booked", ... }
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    const fetchSeats = async () => {
		
	  //const API_BASE_URL = `http://${window.location.hostname}:5000`;
	  //const API_BASE_URL = '';
		
      try {
        const res = await api.get(`/fetchTrips/seats/${tripId}`);
        const map = {};
        (res.data || []).forEach((row) => {
          // Normalize to strings and normalize status text
          const no = String(row.seat_no).trim();
          const status = String(row.seat_status || '').toLowerCase();
          // Treat common values as "booked"
          const isBooked = ['booked', 'y', '1', 'true'].includes(status);
          map[no] = isBooked ? 'Booked' : 'Available';
        });
        setSeatStatusMap(map);
      } catch (err) {
        console.error('Error loading seat layout', err);
      }
    };
    fetchSeats();
  }, [tripId]);

  const toggleSeat = (seatNo) => {
    if (seatStatusMap[String(seatNo)] === 'Booked') return; // ignore booked
    let next = [...selected];
    if (next.includes(String(seatNo))) {
      next = next.filter((s) => s !== String(seatNo));
    } else {
      next.push(String(seatNo));
    }
    setSelected(next);
    onSeatSelect?.(next);
  };

  /** Renders one seat button with correct color/state */
  const renderSeatBtn = (seatNo) => {
    const key = String(seatNo);
    const status = seatStatusMap[key]; // "Booked" | "Available" | undefined
    const isSelected = selected.includes(key);

    let className = 'seat available';
    if (status === 'Booked') className = 'seat booked';
    else if (isSelected) className = 'seat selected';

    return (
      <button
        key={key}
        className={className}
        onClick={() => toggleSeat(key)}
        disabled={status === 'Booked'}
        title={status === 'Booked' ? 'Booked' : 'Available'}
      >
        {key}
      </button>
    );
  };

  // Exact numbering & positions like JSP/screenshots
  const row1 = [1, 8, 9, 16, 17, 24, 25, 32, 33, 40];
  const row2 = [2, 7, 10, 15, 18, 23, 26, 31, 34, 39];
  const row3 = [3, 6, 11, 14, 19, 22, 27, 30, 35, 38];
  const row4 = [4, 5, 12, 13, 20, 21, 28, 29, 36, 37];

  return (
    <div>
      <p><strong>Selected Seats for Trip:</strong> {selected.join(', ') || 'None'}</p>

      <table className="bus-layout-table">
        <tbody>
          {/* Row 1 with DRIVER cell */}
          <tr>
            <td className="driver-cell">
              <div className="driver-seat">Driver</div>
            </td>
            {row1.map((n) => (
              <td key={`r1-${n}`} className="seat-cell">
                {renderSeatBtn(n)}
              </td>
            ))}
          </tr>

          {/* Row 2 */}
          <tr>
            <td className="empty-space" />
            {row2.map((n) => (
              <td key={`r2-${n}`} className="seat-cell">
                {renderSeatBtn(n)}
              </td>
            ))}
          </tr>

          {/* Aisle spacer (full-width) */}
          <tr>
            <td className="empty-space" />
            {Array.from({ length: row1.length }).map((_, i) => (
              <td key={`sp-${i}`} className="aisle-gap" />
            ))}
          </tr>

          {/* Row 3 */}
          <tr>
            <td className="empty-space" />
            {row3.map((n) => (
              <td key={`r3-${n}`} className="seat-cell">
                {renderSeatBtn(n)}
              </td>
            ))}
          </tr>

          {/* Row 4 */}
          <tr>
            <td className="empty-space" />
            {row4.map((n) => (
              <td key={`r4-${n}`} className="seat-cell">
                {renderSeatBtn(n)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default SeatLayout;
