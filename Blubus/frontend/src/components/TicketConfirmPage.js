// src/components/TicketConfirmPage.js
import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const parseAsISTWallClock = (v) => {
  if (!v) return null;

  // If already Date (e.g. new Date())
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
      }).format(d)        // YYYY-MM-DD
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

function TicketConfirmPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const printRef = useRef(null);

  const data = location.state;

  useEffect(() => {
    if (!data?.booking) navigate('/book-ticket');
  }, [data, navigate]);

  if (!data?.booking) return null;

  const { booking } = data;
  const { trip, contact, passengers, total_cost, price_per_seat, booking_id } = booking;

  const handlePrint = () => window.print();
  const CANVAS_WIDTH = 840;

  return (
    <div className="td-shell" style={{
      minHeight: '100vh',
      background: '#f2f4f8',
      padding: 24,
      overflowX: 'auto',
      overflowY: 'auto',
      touchAction: 'auto'
    }}>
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

      <div className="td-canvas" style={{ width: CANVAS_WIDTH, margin: '0 auto' }} ref={printRef}>
        <h1 className="td-h1" style={{ textAlign: 'center', margin: 0 }}>BluBus</h1>
        <h2 className="td-h2" style={{ textAlign: 'center', marginTop: 6 }}>Booking Details</h2>

        {/* Trip Summary */}
        <div className="td-card" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px 24px',
          background: '#fff',
          padding: 16,
          borderRadius: 8,
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          border: '1px solid #e7eef6',
          margin: '0 0 12px 0'
        }}>
          <div>
            <Line label="Booking ID" value={booking_id} />
            <Line label="Source" value={trip.source_locn} />
            <Line label="Departure Date" value={fmtDate(trip.departure_date || trip.departure_time)} />
            <Line label="Departure Time" value={fmtTime(trip.departure_time)} />
            <Line label="Service No" value={trip.service_no} />
            <Line label="Service Type" value={trip.service_type} />
            <Line label="AC Coach" value={trip.ac_coach} />
            <Line label="Trip No" value={trip.trip_id} />
            <Line label="Booked Date/Time" value={fmtDT(new Date())} />
          </div>
          <div>
            <Line label="Booking Status" value="Confirmed" />
            <Line label="Destination" value={trip.dest_locn} />
            <Line label="Arrival Date" value={fmtDate(trip.arrival_date || trip.arrival_time)} />
            <Line label="Arrival Time" value={fmtTime(trip.arrival_time)} />
            <Line label="Reg. Number" value={trip.reg_number} />
            <Line label="Price per Seat" value={price_per_seat} />
            <Line label="Total Cost" value={total_cost} />
            <Line label="Vehicle" value={`${trip.vehicle_make} - ${trip.vehicle_model}`} />
          </div>
        </div>

        {/* ✅ Contact + Boarding/Dropping */}
        <div className="td-card" style={{
          background: '#fff',
          padding: 16,
          borderRadius: 8,
          boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          border: '1px solid #e7eef6',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px 20px',
          margin: '0 0 12px 0'
        }}>
          <div><strong>Boarding Point:</strong> {contact.boarding_point}</div>
          <div><strong>Dropping Point:</strong> {contact.dropping_point}</div>
          <div><strong>Mobile:</strong> {contact.mobile}</div>
          <div><strong>Email:</strong> {contact.email}</div>
        </div>

        <h3 className="td-h3" style={{ textAlign: 'center', marginTop: 8, marginBottom: 8 }}>Passenger Details</h3>

        <div className="td-card" style={{ background: '#fff', padding: 0, borderRadius: 8, boxShadow: '0 2px 6px rgba(0,0,0,0.06)', border: '1px solid #e7eef6' }}>
          <div className="td-table-header" style={{
            display: 'grid',
            gridTemplateColumns: '100px 1fr 90px 70px 100px 140px',
            columnGap: '16px',
            background: '#0b73ff',
            color: '#fff',
            padding: '10px 12px',
            fontWeight: 600
          }}>
            <div>Ticket ID</div>
            <div>Passenger Name</div>
            <div>Seat No</div>
            <div>Age</div>
            <div>Gender</div>
            <div>Ticket Status</div>
          </div>

          <div>
            {passengers.map((p) => (
              <div
                key={`${p.ticket_id}-${p.seatNo}`}
                className="td-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 90px 70px 100px 140px',
                  columnGap: '16px',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderTop: '1px solid #e9eef6',
                  wordBreak: 'break-word'
                }}
              >
                <div>{p.ticket_id}</div>
                <div>{p.fullName}</div>
                <div>{p.seatNo}</div>
                <div>{p.age}</div>
                <div>{p.gender}</div>
                <div>Confirmed</div>
              </div>
            ))}
          </div>
        </div>

        <div className="td-actions" style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 16 }}>
          <button onClick={handlePrint} style={{ background: '#0b73ff', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 6, cursor: 'pointer' }}>
            Print
          </button>
          <button onClick={() => navigate('/book-ticket')} style={{ background: '#d9534f', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 6, cursor: 'pointer' }}>
            Back to Trips
          </button>
        </div>
      </div>
    </div>
  );
}

export default TicketConfirmPage;
