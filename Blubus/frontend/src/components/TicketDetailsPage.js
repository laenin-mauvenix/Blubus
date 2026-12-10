
import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import api from "../api/axios";
import LoginBackground2 from "../assets/LoginBackground2.jpg";

const COLORS = {
  navy: "#123B70",
  dark: "#0c2546",
  blue: "#19477f",
  pale: "#f3f7fc",
  border: "#dce6f2",
  muted: "#64748b",
  white: "#ffffff",
};

const parseAsISTWallClock = (v) => {
  if (!v) return null;

  if (v instanceof Date) {
    return Number.isFinite(v.getTime()) ? v : null;
  }

  let s = String(v);

  if (s.endsWith("Z")) s = s.replace("Z", "");

  s = s.replace(" ", "T");

  if (!/[+-]\d{2}:\d{2}$/.test(s)) {
    s += "+05:30";
  }

  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? d : null;
};

const fmtDate = (v) => {
  const d = parseAsISTWallClock(v);

  return d
    ? new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
      }).format(d)
    : "";
};




const fmtTime = (v) => {
  const d = parseAsISTWallClock(v);

  return d
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(d)
    : "";
};

const fmtDT = (v) => {
  const d = parseAsISTWallClock(v);

  return d
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(d)
    : "";
};

const toMs = (v) => {
  const d = parseAsISTWallClock(v);
  return d ? d.getTime() : null;
};

// UI-only component

function DetailItem({ label, value,  }) {
  return (
    <div className="td-detail-item">
      <span className="td-detail-label">
        {label}
      </span>

      <span className="td-detail-value td-screen-value">
        {value ?? ""}
      </span>

    </div>
  );
}


export default function TicketDetailsPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Existing user and booking resolution
  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user"));

  const booking = location.state?.booking;

  const [passengers, setPassengers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // UI-only responsive state
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 768
      : false
  );

  // Existing API call - unchanged
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!booking) {
      navigate("/booking-history", {
        state: { user },
      });
      return;
    }

    (async () => {
      try {
        setLoading(true);

        const { data } = await api.get(
          `/loadTicketDetails/${bookingId}/passengers`
        );

        setPassengers(data || []);
      } catch (e) {
        console.error(e);
        setErr("Failed to load passengers.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, booking, bookingId, navigate]);

  // Responsive styling only
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (!user || !booking) return null;

  // Existing cancellation logic - unchanged
  const handleCancelTicket = () => {
    const status = String(
      booking?.booking_status || ""
    )
      .trim()
      .toLowerCase();

    if (status === "cancelled") {
      alert("Booking is already cancelled.");
      return;
    }

    const now = Date.now();

    const depTs =
      toMs(booking.departure_time) ??
      toMs(booking.departure_date);

    const arrTs =
      toMs(booking.arrival_time) ??
      toMs(booking.arrival_date);

    if (arrTs !== null && arrTs <= now) {
      alert(
        "Cannot cancel — this trip is already completed."
      );
      return;
    }

    if (depTs !== null && depTs <= now) {
      alert(
        "Cannot cancel — this trip has already started."
      );
      return;
    }

    navigate(`/booking/${bookingId}/cancel`, {
      state: { user, booking, passengers },
    });
  };

  // UI styling
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      backgroundColor: COLORS.pale,
      color: COLORS.dark,
      fontFamily: "'Segoe UI', Arial, sans-serif",
      boxSizing: "border-box",
    },

    header: {
      height: 76,
      padding: isMobile ? "0 20px" : "0 7%",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: COLORS.white,
      boxShadow: "0 2px 14px rgba(15,23,42,0.06)",
      boxSizing: "border-box",
    },

    brand: {
      fontSize: isMobile ? 26 : 30,
      fontWeight: 800,
      letterSpacing: "-1.2px",
      color: COLORS.navy,
    },

    headerTag: {
      fontSize: 13,
      color: COLORS.muted,
      fontWeight: 500,
    },

    main: {
      minHeight: "calc(100vh - 76px)",
      padding: isMobile
        ? "35px 15px 60px"
        : "55px 5% 85px",
      boxSizing: "border-box",
      backgroundImage: `
        linear-gradient(
          100deg,
          rgba(12,37,70,0.97) 0%,
          rgba(17,46,80,0.93) 50%,
          rgba(18,48,82,0.83) 100%
        ),
        url(${LoginBackground2})
      `,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: isMobile
        ? "scroll"
        : "fixed",
      backgroundRepeat: "no-repeat",
    },

    container: {
      width: "100%",
      maxWidth: 1100,
      margin: "0 auto",
      boxSizing: "border-box",
    },

    hero: {
      textAlign: "center",
      color: COLORS.white,
      marginBottom: 30,
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      color: "#d4e3f5",
      marginBottom: 12,
    },

    heroTitle: {
      fontSize: isMobile ? 30 : 43,
      fontWeight: 800,
      lineHeight: 1.2,
      letterSpacing: "-1px",
      margin: "0 0 12px",
      color: COLORS.white,
    },

    heroText: {
      fontSize: isMobile ? 14 : 16,
      color: "#e2e8f0",
      lineHeight: 1.7,
      margin: 0,
    },

    card: {
      backgroundColor: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 18,
      boxShadow: "0 14px 38px rgba(0,0,0,0.12)",
      padding: isMobile
        ? "22px 17px"
        : "27px 30px",
      marginBottom: 20,
      boxSizing: "border-box",
    },

    sectionHeading: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      marginBottom: 22,
    },

    sectionNumber: {
      width: 35,
      height: 35,
      minWidth: 35,
      borderRadius: 10,
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 14,
      fontWeight: 800,
    },

    sectionTitle: {
      fontSize: isMobile ? 18 : 20,
      fontWeight: 800,
      color: COLORS.navy,
      margin: 0,
    },

    sectionDescription: {
      fontSize: 13,
      color: COLORS.muted,
      margin: "5px 0 0",
      lineHeight: 1.5,
    },

    bookingBanner: {
      display: "flex",
      flexDirection: isMobile
        ? "column"
        : "row",
      justifyContent: "space-between",
      alignItems: isMobile
        ? "flex-start"
        : "center",
      gap: 16,
      padding: "20px 24px",
      marginBottom: 23,
      background:
        "linear-gradient(110deg, #123B70, #19477f)",
      borderRadius: 14,
      color: COLORS.white,
    },

    bannerLabel: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: "1.2px",
      color: "#c9d9ee",
      marginBottom: 7,
    },

    bannerValue: {
      fontSize: 25,
      fontWeight: 800,
      color: COLORS.white,
    },

    statusBadge: {
      display: "inline-flex",
      alignItems: "center",
      padding: "9px 15px",
      backgroundColor: "rgba(255,255,255,0.14)",
      border: "1px solid rgba(255,255,255,0.30)",
      borderRadius: 30,
      color: COLORS.white,
      fontSize: 13,
      fontWeight: 700,
    },

    route: {
      display: "flex",
      flexDirection: isMobile
        ? "column"
        : "row",
      justifyContent: "space-between",
      alignItems: isMobile
        ? "flex-start"
        : "center",
      gap: 16,
      padding: "22px 25px",
      marginBottom: 22,
      backgroundColor: "#edf4fc",
      border: "1px solid #d4e4f7",
      borderRadius: 12,
    },

    routeCity: {
      fontSize: isMobile ? 22 : 26,
      fontWeight: 800,
      color: COLORS.navy,
      overflowWrap: "anywhere",
    },

    routeLabel: {
      fontSize: 11,
      fontWeight: 700,
      color: COLORS.muted,
      letterSpacing: "1.1px",
      marginBottom: 6,
    },

    routeArrow: {
      fontSize: 27,
      color: COLORS.navy,
      fontWeight: 700,
    },

    detailsGrid: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(2, minmax(0, 1fr))",
      gap: 13,
    },

    fareBox: {
      display: "flex",
      flexDirection: isMobile
        ? "column"
        : "row",
      justifyContent: "space-between",
      alignItems: isMobile
        ? "flex-start"
        : "center",
      gap: 15,
      padding: "20px 22px",
      marginTop: 22,
      backgroundColor: "#edf4fc",
      border: "1px solid #d4e4f7",
      borderRadius: 12,
    },

    fareLabel: {
      color: COLORS.muted,
      fontSize: 13,
      fontWeight: 600,
      marginBottom: 5,
    },

    fareValue: {
      color: COLORS.navy,
      fontSize: 28,
      fontWeight: 800,
    },

    tableWrap: {
      width: "100%",
      overflowX: "auto",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
    },

    table: {
      width: "100%",
      minWidth: 780,
      borderCollapse: "collapse",
    },

    th: {
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      textAlign: "left",
      padding: "16px 14px",
      fontSize: 13,
      fontWeight: 700,
    },

    td: {
      padding: "16px 14px",
      borderBottom: `1px solid ${COLORS.border}`,
      fontSize: 14,
      color: COLORS.dark,
    },

    seatBadge: {
      display: "inline-flex",
      padding: "7px 12px",
      backgroundColor: "#eaf2fc",
      border: "1px solid #d4e4f7",
      borderRadius: 8,
      color: COLORS.navy,
      fontWeight: 800,
      fontSize: 13,
    },

    ticketStatus: {
      display: "inline-flex",
      padding: "7px 12px",
      borderRadius: 20,
      backgroundColor: "#eaf2fc",
      color: COLORS.navy,
      fontSize: 12,
      fontWeight: 700,
    },

    actions: {
      display: "flex",
      flexDirection: isMobile
        ? "column"
        : "row",
      justifyContent: "center",
      gap: 13,
      marginTop: 25,
    },

    printButton: {
      minHeight: 48,
      padding: "0 28px",
      border: `1px solid ${COLORS.navy}`,
      borderRadius: 10,
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow:
        "0 8px 18px rgba(18,59,112,0.18)",
    },

    cancelButton: {
      minHeight: 48,
      padding: "0 28px",
      border: "1px solid #d99b9b",
      borderRadius: 10,
      backgroundColor: "#fff1f2",
      color: "#b42332",
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
    },

    backButton: {
      minHeight: 48,
      padding: "0 28px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      backgroundColor: "#edf4fc",
      color: COLORS.navy,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
    },

    footer: {
      marginTop: 30,
      color: "#d5e2f2",
      textAlign: "center",
      fontSize: 12,
    },
  };

  return (
    <div className="td-shell" style={styles.page}>
      <style>{`
        .td-detail-item {
          padding: 15px 17px;
          background: #f7faff;
          border: 1px solid #dce6f2;
          border-radius: 11px;
          min-width: 0;
          box-sizing: border-box;
        }

        .td-detail-label {
          display: block;
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .td-detail-value {
          display: block;
          color: #0c2546;
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
		
		
.td-print-value {
  display: none;
}




@media print {
  @page {
    size: A4;
    margin: 8mm;
  }

html, body {
    margin: 0 !important;
    padding: 0 !important;
  }

.td-shell {
    background: white !important;
    min-height: auto !important;
    font-size: 10px !important;
  }

.td-header,
  .td-hero,
  .td-actions,
  .td-footer,
  .td-no-print,
  .td-section-number,
  .td-section-description {
    display: none !important;
  }

.td-main {
    background: white !important;
    background-image: none !important;
    padding: 0 !important;
    min-height: auto !important;
  }

.td-canvas {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
  }

/* Compact printed heading */
  .td-print-heading {
    display: block !important;
    text-align: center !important;
    color: black !important;
    margin: 0 0 6px !important;
  }

.td-print-heading h1 {
    font-size: 21px !important;
    margin: 0 0 2px !important;
  }

.td-print-heading h2 {
    font-size: 15px !important;
    margin: 0 !important;
  }

/* Main sections */
  .td-card {
    background: white !important;
    box-shadow: none !important;
    border: 1px solid #999 !important;
    border-radius: 3px !important;
    padding: 8px 10px !important;
    margin-bottom: 6px !important;
    break-inside: auto !important;
  }

.td-card > div:first-child {
    margin-bottom: 7px !important;
  }

.td-section-title {
    color: black !important;
    font-size: 12px !important;
    margin: 0 !important;
  }

/* Booking ID and status - first half
     of the combined container */
  .td-booking-banner {
    display: grid !important;
    grid-template-columns: 1fr 1fr !important;
    gap: 4px 12px !important;
    align-items: center !important;
    background: white !important;
    color: black !important;
    margin: 0 !important;
    padding: 7px 9px 5px !important;
    border: 1px solid #999 !important;
    border-bottom: 0 !important;
    border-radius: 5px 5px 0 0 !important;
  }

.td-booking-banner > div {
    display: flex !important;
    flex-direction: row !important;
    align-items: baseline !important;
    gap: 5px !important;
    min-width: 0 !important;
  }

.td-booking-banner > div:last-child {
    justify-content: flex-end !important;
  }

.td-booking-banner > div > div:first-child {
    margin: 0 !important;
    font-size: 10px !important;
    letter-spacing: 0 !important;
    white-space: nowrap !important;
  }

.td-booking-banner > div > div:first-child::after {
    content: ":";
  }

.td-booking-banner > div > div:nth-child(2) {
    font-size: 12px !important;
    font-weight: 700 !important;
  }

.td-booking-banner span {
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
    font-size: 12px !important;
    white-space: nowrap !important;
  }

.td-booking-banner * {
    color: black !important;
  }

/* Departure and arrival - second half
     of the same visual container */
  .td-route {
    display: flex !important;
    flex-direction: row !important;
    justify-content: space-between !important;
    align-items: center !important;
    gap: 6px !important;
    background: white !important;
    margin: 0 0 8px !important;
    padding: 5px 9px 7px !important;
    border: 1px solid #999 !important;
    border-top: 0 !important;
    border-radius: 0 0 5px 5px !important;
  }

.td-route > div:first-child,
  .td-route > div:last-child {
    display: flex !important;
    flex-direction: row !important;
    align-items: baseline !important;
    gap: 5px !important;
    min-width: 0 !important;
  }

.td-route > div:last-child {
    text-align: right !important;
  }

.td-route > div > div:first-child {
    margin: 0 !important;
    font-size: 10px !important;
    letter-spacing: 0 !important;
    white-space: nowrap !important;
  }

.td-route > div:first-child > div:first-child::after,
  .td-route > div:last-child > div:first-child::after {
    content: ":";
  }

.td-route > div > div:last-child {
    font-size: 13px !important;
  }

.td-route > div:nth-child(2) {
    font-size: 16px !important;
  }

.td-route * {
    color: black !important;
  }

/* Remove individual field containers,
     including boarding and contact fields */
  .td-detail-item {
    display: flex !important;
    flex-direction: row !important;
    align-items: baseline !important;
    gap: 4px !important;
    padding: 2px 0 !important;
    margin: 0 !important;
    background: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    min-height: 0 !important;
  }

.td-detail-label {
    display: inline !important;
    color: black !important;
    font-size: 10px !important;
    font-weight: 700 !important;
    line-height: 1.35 !important;
    margin: 0 !important;
    white-space: nowrap !important;
  }

.td-detail-label::after {
    content: ":";
  }

.td-detail-value {
    display: inline !important;
    color: black !important;
    font-size: 10px !important;
    font-weight: 600 !important;
    line-height: 1.35 !important;
    overflow-wrap: anywhere !important;
  }

/* Compact two-column field layout */
  .td-card > div:has(> .td-detail-item) {
    display: grid !important;
    grid-template-columns:
      repeat(2, minmax(0, 1fr)) !important;
    gap: 2px 12px !important;
  }

/* Fare summary */
  .td-fare {
    background: white !important;
    margin-top: 8px !important;
    padding: 6px 9px !important;
    gap: 6px !important;
    border: 1px solid #ddd !important;
    border-radius: 3px !important;
  }

.td-fare * {
    color: black !important;
  }

.td-fare > div > div {
    margin-bottom: 1px !important;
    font-size: 10px !important;
  }

.td-fare > div:last-child > div:last-child {
    font-size: 15px !important;
  }

/* Compact passenger table */
  .td-table-wrap {
    overflow: visible !important;
    border-radius: 2px !important;
  }

.td-table {
    width: 100% !important;
    min-width: 0 !important;
    border-collapse: collapse !important;
  }

.td-table th,
  .td-table td {
    padding: 4px 5px !important;
    font-size: 9px !important;
    line-height: 1.2 !important;
    color: black !important;
  }

.td-table th {
    background: #eee !important;
  }

.td-table tr {
    break-inside: avoid !important;
  }

.td-seat-badge,
  .td-ticket-status {
    background: white !important;
    color: black !important;
    border: 1px solid #ccc !important;
    border-radius: 2px !important;
    padding: 2px 4px !important;
    font-size: 9px !important;
  }
}
      `}</style>

      {/* BluBus header */}
      <header className="td-header" style={styles.header}>
        <div
		  style={{
			...styles.brand,
			cursor: "pointer",
		  }}
		  onClick={() => navigate("/book-ticket")}
		>
		  BluBus
		</div>

        {!isMobile && (
          <span style={styles.headerTag}>
            Your journey, our priority
          </span>
        )}
      </header>

      <main className="td-main" style={styles.main}>
        <div className="td-canvas" style={styles.container}>
          {/* Print-only heading */}
          <div
            className="td-print-heading"
            style={{ display: "none" }}
          >
            <h1 style={{ margin: "0 0 5px" }}>
              BluBus
            </h1>

            <h2 style={{ margin: 0 }}>
              Booking Details
            </h2>
          </div>

          {/* Screen heading */}
          <div className="td-hero" style={styles.hero}>
            <div style={styles.eyebrow}>
              BLUBUS · MY BOOKINGS
            </div>

            <h1 style={styles.heroTitle}>
              Ticket Details
            </h1>

            <p style={styles.heroText}>
              View your journey, passenger information
              and booking status in one place.
            </p>
          </div>

          {/* Booking details */}
          <section className="td-card" style={styles.card}>
            <div style={styles.sectionHeading}>
              <div
                className="td-section-number"
                style={styles.sectionNumber}
              >
                01
              </div>

              <div>
                <h2
                  className="td-section-title"
                  style={styles.sectionTitle}
                >
                  Booking Details
                </h2>

                <p
                  className="td-section-description"
                  style={styles.sectionDescription}
                >
                  Your journey and reservation information
                </p>
              </div>
            </div>

            {/* Booking ID and status */}
            <div
              className="td-booking-banner"
              style={styles.bookingBanner}
            >
              <div>
                <div style={styles.bannerLabel}>
                  BOOKING ID
                </div>

                <div style={styles.bannerValue}>
                  {booking.booking_id}
                </div>
              </div>

              <div>
                <div style={styles.bannerLabel}>
                  BOOKING STATUS
                </div>

                <span style={styles.statusBadge}>
                  {booking.booking_status}
                </span>
              </div>
            </div>

            {/* Route */}
            <div className="td-route" style={styles.route}>
              <div>
                <div style={styles.routeLabel}>
                  DEPARTURE FROM
                </div>

                <div style={styles.routeCity}>
                  {booking.source}
                </div>
              </div>

              <div style={styles.routeArrow}>
                {isMobile ? "↓" : "→"}
              </div>

              <div>
                <div style={styles.routeLabel}>
                  ARRIVAL AT
                </div>

                <div style={styles.routeCity}>
                  {booking.destination}
                </div>
              </div>
            </div>

            {/* Existing booking fields */}
            <div style={styles.detailsGrid}>
              
			<DetailItem
			  label="Departure Date"
			  value={fmtDate(booking.departure_date ||
			   booking.departure_time)}
			/>

			<DetailItem
			  label="Arrival Date"
			  value={fmtDate(booking.arrival_date ||
			   booking.arrival_time)}
			/>


              <DetailItem
                label="Departure Time"
                value={fmtTime(booking.departure_time)}
              />

              <DetailItem
                label="Arrival Time"
                value={fmtTime(booking.arrival_time)}
              />

              <DetailItem
                label="Service Number"
                value={booking.service_no}
              />

              <DetailItem
                label="Registration Number"
                value={booking.registration_number}
              />

              <DetailItem
                label="Service Type"
                value={booking.service_type}
              />

              <DetailItem
                label="Price per Seat"
                value={booking.price_per_seat}
              />

              <DetailItem
                label="AC Coach"
                value={booking.ac_coach}
              />

              <DetailItem
                label="Trip Number"
                value={booking.trip_id}
              />

              <DetailItem
                label="Vehicle"
                value={`${booking.vehicle_make} - ${booking.vehicle_model}`}
              />

              <DetailItem
                label="Booked Date/Time"
                value={fmtDT(booking.booked_date_time)}
              />
            </div>

            {/* Total cost */}
            <div className="td-fare" style={styles.fareBox}>
              <div>
                <div style={styles.fareLabel}>
                  Booking Fare Summary
                </div>

                <div
                  style={{
                    color: COLORS.navy,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Booking #{booking.booking_id}
                </div>
              </div>

              <div>
                <div style={styles.fareLabel}>
                  Total Cost
                </div>

                <div style={styles.fareValue}>
                  ₹{Number(
                    booking.total_cost || 0
                  ).toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          </section>

          {/* Boarding and contact */}
          <section className="td-card" style={styles.card}>
            <div style={styles.sectionHeading}>
              <div
                className="td-section-number"
                style={styles.sectionNumber}
              >
                02
              </div>

              <div>
                <h2
                  className="td-section-title"
                  style={styles.sectionTitle}
                >
                  Boarding & Contact Details
                </h2>

                <p
                  className="td-section-description"
                  style={styles.sectionDescription}
                >
                  Your boarding locations and contact details
                </p>
              </div>
            </div>

            <div style={styles.detailsGrid}>
              <DetailItem
                label="Boarding Point"
                value={booking.boarding_point || ""}
              />

              <DetailItem
                label="Dropping Point"
                value={booking.dropping_point || ""}
              />

              <DetailItem
                label="Mobile Number"
                value={booking.mobile_no}
              />

              <DetailItem
                label="Email ID"
                value={booking.email_id}
              />
            </div>
          </section>

          {/* Passenger details */}
          <section className="td-card" style={styles.card}>
            <div style={styles.sectionHeading}>
              <div
                className="td-section-number"
                style={styles.sectionNumber}
              >
                03
              </div>

              <div>
                <h2
                  className="td-section-title"
                  style={styles.sectionTitle}
                >
                  Passenger Details
                </h2>

                <p
                  className="td-section-description"
                  style={styles.sectionDescription}
                >
                  View the tickets associated with this booking
                </p>
              </div>
            </div>

            <div
              className="td-table-wrap"
              style={styles.tableWrap}
            >
              <table className="td-table" style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Ticket ID</th>
                    <th style={styles.th}>Passenger Name</th>
                    <th style={styles.th}>Seat</th>
                    <th style={styles.th}>Age</th>
                    <th style={styles.th}>Gender</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {!loading &&
                    !err &&
                    passengers.map((p, i) => (
                      <tr
                        key={p.ticket_id ?? i}
                        style={{
                          backgroundColor:
                            i % 2 === 0
                              ? "#ffffff"
                              : "#f8fbff",
                        }}
                      >
                        <td style={styles.td}>
                          {p.ticket_id}
                        </td>

                        <td style={styles.td}>
                          {p.passenger_name}
                        </td>

                        <td style={styles.td}>
                          <span
                            className="td-seat-badge"
                            style={styles.seatBadge}
                          >
                            {p.seat_no}
                          </span>
                        </td>

                        <td style={styles.td}>
                          {p.age}
                        </td>

                        <td style={styles.td}>
                          {p.gender}
                        </td>

                        <td style={styles.td}>
                          <span
                            className="td-ticket-status"
                            style={styles.ticketStatus}
                          >
                            {p.ticket_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>

              {/* Existing loading/error/empty states */}
              {loading && (
                <div
                  style={{
                    padding: 20,
                    color: COLORS.muted,
                    fontSize: 14,
                  }}
                >
                  Loading…
                </div>
              )}

              {!loading && err && (
                <div
                  style={{
                    padding: 20,
                    color: "#b42332",
                    fontSize: 14,
                  }}
                >
                  {err}
                </div>
              )}

              {!loading &&
                !err &&
                passengers.length === 0 && (
                  <div
                    style={{
                      padding: 20,
                      color: COLORS.muted,
                      fontSize: 14,
                    }}
                  >
                    No passenger records.
                  </div>
                )}
            </div>

            {/* Existing buttons and interactions */}
            <div
              className="td-actions"
              style={styles.actions}
            >
              <button
                type="button"
                onClick={() => window.print()}
                style={styles.printButton}
              >
                Print Ticket
              </button>

              <button
                type="button"
                onClick={handleCancelTicket}
                style={styles.cancelButton}
              >
                Cancel Ticket
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/booking-history", {
                    state: { user },
                  })
                }
                style={styles.backButton}
              >
                Back
              </button>
            </div>
          </section>

          <div className="td-footer" style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}
