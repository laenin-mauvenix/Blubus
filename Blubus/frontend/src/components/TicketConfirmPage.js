
import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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

  if (s.endsWith("Z")) {
    s = s.replace("Z", "");
  }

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

// Display component - styling only
function DetailItem({ label, value }) {
  return (
    <div className="tc-detail-item">
      <span className="tc-detail-label">
        {label}
      </span>

      <span className="tc-detail-value">
        {value ?? ""}
      </span>
    </div>
  );
}

function TicketConfirmPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const printRef = useRef(null);

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 768
      : false
  );

  const data = location.state;

  useEffect(() => {
    if (!data?.booking) {
      navigate("/book-ticket");
    }
  }, [data, navigate]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (!data?.booking) return null;

  const { booking } = data;

  const {
    trip,
    contact,
    passengers,
    total_cost,
    price_per_seat,
    booking_id,
  } = booking;

  // Existing print interaction - unchanged
  const handlePrint = () => window.print();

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
      boxSizing: "border-box",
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

    detailsGrid: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(2, minmax(0, 1fr))",
      gap: 13,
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
      backgroundColor: "#eaf6ee",
      color: "#166534",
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
      padding: "0 30px",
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

    backButton: {
      minHeight: 48,
      padding: "0 26px",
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
    <div className="tc-page" style={styles.page}>
      <style>{`
        .tc-detail-item {
          padding: 15px 17px;
          background: #f7faff;
          border: 1px solid #dce6f2;
          border-radius: 11px;
          min-width: 0;
          box-sizing: border-box;
        }

        .tc-detail-label {
          display: block;
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .tc-detail-value {
          display: block;
          color: #0c2546;
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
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

  .tc-page {
    background: white !important;
    min-height: auto !important;
    font-size: 10px !important;
  }

  /* Hide screen-only elements */
  .tc-header,
  .tc-hero,
  .tc-actions,
  .tc-footer,
  .tc-section-number,
  .tc-section-description {
    display: none !important;
  }

  .tc-main {
    background: white !important;
    background-image: none !important;
    padding: 0 !important;
    min-height: auto !important;
  }

  .tc-container {
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
  }

  /* Print heading */
  .tc-print-heading {
    display: block !important;
    text-align: center !important;
    color: black !important;
    margin: 0 0 6px !important;
  }

  .tc-print-heading h1 {
    font-size: 21px !important;
    margin: 0 0 2px !important;
  }

  .tc-print-heading h2 {
    font-size: 15px !important;
    margin: 0 !important;
  }

  /* Compact sections */
  .tc-card {
    background: white !important;
    box-shadow: none !important;
    border: 1px solid #999 !important;
    border-radius: 3px !important;
    padding: 8px 10px !important;
    margin-bottom: 6px !important;
    break-inside: auto !important;
  }

  .tc-card > div:first-child {
    margin-bottom: 7px !important;
  }

  .tc-section-title {
    color: black !important;
    font-size: 12px !important;
    margin: 0 !important;
  }

  /* Booking ID and booking status */
  .tc-booking-banner {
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

  .tc-booking-banner > div {
    display: flex !important;
    flex-direction: row !important;
    align-items: baseline !important;
    gap: 5px !important;
    min-width: 0 !important;
  }

  .tc-booking-banner > div:last-child {
    justify-content: flex-end !important;
  }

  .tc-booking-banner > div > div:first-child {
    margin: 0 !important;
    font-size: 10px !important;
    letter-spacing: 0 !important;
    white-space: nowrap !important;
  }

  .tc-booking-banner > div > div:first-child::after {
    content: ":";
  }

  .tc-booking-banner > div > div:nth-child(2) {
    font-size: 12px !important;
    font-weight: 700 !important;
  }

  .tc-booking-banner span {
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
    font-size: 12px !important;
    white-space: nowrap !important;
  }

  .tc-booking-banner * {
    color: black !important;
  }

  /* Departure and arrival:
     connected to booking banner */
  .tc-route {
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

  .tc-route > div:first-child,
  .tc-route > div:last-child {
    display: flex !important;
    flex-direction: row !important;
    align-items: baseline !important;
    gap: 5px !important;
    min-width: 0 !important;
  }

  .tc-route > div:last-child {
    text-align: right !important;
  }

  .tc-route > div > div:first-child {
    margin: 0 !important;
    font-size: 10px !important;
    letter-spacing: 0 !important;
    white-space: nowrap !important;
  }

  .tc-route > div:first-child > div:first-child::after,
  .tc-route > div:last-child > div:first-child::after {
    content: ":";
  }

  .tc-route > div > div:last-child {
    font-size: 13px !important;
  }

  .tc-route > div:nth-child(2) {
    font-size: 16px !important;
  }

  .tc-route * {
    color: black !important;
  }

  /* Remove individual detail containers */
  .tc-detail-item {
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

  .tc-detail-label {
    display: inline !important;
    color: black !important;
    font-size: 10px !important;
    font-weight: 700 !important;
    line-height: 1.35 !important;
    margin: 0 !important;
    white-space: nowrap !important;
  }

  .tc-detail-label::after {
    content: ":";
  }

  .tc-detail-value {
    display: inline !important;
    color: black !important;
    font-size: 10px !important;
    font-weight: 600 !important;
    line-height: 1.35 !important;
    overflow-wrap: anywhere !important;
  }

  /* Two-column booking/contact fields */
  .tc-card > div:has(> .tc-detail-item) {
    display: grid !important;
    grid-template-columns:
      repeat(2, minmax(0, 1fr)) !important;
    gap: 2px 12px !important;
  }

  /* Payment summary */
  .tc-fare {
    background: white !important;
    margin-top: 8px !important;
    padding: 6px 9px !important;
    gap: 6px !important;
    border: 1px solid #ddd !important;
    border-radius: 3px !important;
  }

  .tc-fare * {
    color: black !important;
  }

  .tc-fare > div > div {
    margin-bottom: 1px !important;
    font-size: 10px !important;
  }

  .tc-fare > div:last-child > div:last-child {
    font-size: 15px !important;
  }

  /* Compact passenger table */
  .tc-table-wrap {
    overflow: visible !important;
    border-radius: 2px !important;
  }

  .tc-table {
    width: 100% !important;
    min-width: 0 !important;
    border-collapse: collapse !important;
  }

  .tc-table th,
  .tc-table td {
    padding: 4px 5px !important;
    font-size: 9px !important;
    line-height: 1.2 !important;
    color: black !important;
  }

  .tc-table th {
    background: #eee !important;
  }

  .tc-table tr {
    break-inside: avoid !important;
  }

  .tc-seat-badge,
  .tc-ticket-status {
    background: white !important;
    color: black !important;
    border: 1px solid #ccc !important;
    border-radius: 2px !important;
    padding: 2px 4px !important;
    font-size: 9px !important;
  }
}
      `}</style>

      {/* Screen header */}
      <header
        className="tc-header"
        style={styles.header}
      >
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

      <main className="tc-main" style={styles.main}>
        <div
          className="tc-container"
          style={styles.container}
          ref={printRef}
        >
          {/* Print-only heading */}
          <div
            className="tc-print-heading"
            style={{ display: "none" }}
          >
            <h1 style={{ margin: "0 0 5px" }}>
              BluBus
            </h1>

            <h2 style={{ margin: 0 }}>
              Booking Details
            </h2>
          </div>

          {/* Screen hero */}
          <div className="tc-hero" style={styles.hero}>
            <div style={styles.eyebrow}>
              BLUBUS · BOOKING CONFIRMATION
            </div>

            <h1 style={styles.heroTitle}>
              Booking Confirmed!
            </h1>

            <p style={styles.heroText}>
              Your journey has been booked successfully.
              Review your ticket details below.
            </p>
          </div>

          {/* Booking and trip details */}
          <section
            className="tc-card"
            style={styles.card}
          >
            <div style={styles.sectionHeading}>
              <div
                className="tc-section-number"
                style={styles.sectionNumber}
              >
                01
              </div>

              <div>
                <h2
                  className="tc-section-title"
                  style={styles.sectionTitle}
                >
                  Booking Details
                </h2>

                <p
                  className="tc-section-description"
                  style={styles.sectionDescription}
                >
                  Your confirmed journey information
                </p>
              </div>
            </div>

            {/* Booking ID and status */}
            <div
              className="tc-booking-banner"
              style={styles.bookingBanner}
            >
              <div>
                <div style={styles.bannerLabel}>
                  BOOKING ID
                </div>

                <div style={styles.bannerValue}>
                  {booking_id}
                </div>
              </div>

              <div>
                <div style={styles.bannerLabel}>
                  BOOKING STATUS
                </div>

                <span style={styles.statusBadge}>
                  ✓ Confirmed
                </span>
              </div>
            </div>

            {/* Route */}
            <div className="tc-route" style={styles.route}>
              <div>
                <div style={styles.routeLabel}>
                  DEPARTURE FROM
                </div>

                <div style={styles.routeCity}>
                  {trip.source_locn}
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
                  {trip.dest_locn}
                </div>
              </div>
            </div>

            <div style={styles.detailsGrid}>
              <DetailItem
                label="Departure Date"
                value={fmtDate(
                  trip.departure_date ||
                    trip.departure_time
                )}
              />

              <DetailItem
                label="Arrival Date"
                value={fmtDate(
                  trip.arrival_date ||
                    trip.arrival_time
                )}
              />

              <DetailItem
                label="Departure Time"
                value={fmtTime(trip.departure_time)}
              />

              <DetailItem
                label="Arrival Time"
                value={fmtTime(trip.arrival_time)}
              />

              <DetailItem
                label="Service Number"
                value={trip.service_no}
              />

              <DetailItem
                label="Registration Number"
                value={trip.reg_number}
              />

              <DetailItem
                label="Service Type"
                value={trip.service_type}
              />

              <DetailItem
                label="Price per Seat"
                value={price_per_seat}
              />

              <DetailItem
                label="AC Coach"
                value={trip.ac_coach}
              />

              <DetailItem
                label="Trip Number"
                value={trip.trip_id}
              />

              <DetailItem
                label="Vehicle"
                value={`${trip.vehicle_make} - ${trip.vehicle_model}`}
              />

              <DetailItem
                label="Booked Date/Time"
                value={fmtDT(new Date())}
              />
            </div>

            {/* Total fare */}
            <div className="tc-fare" style={styles.fareBox}>
              <div>
                <div style={styles.fareLabel}>
                  Payment Summary
                </div>

                <div
                  style={{
                    color: COLORS.navy,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Confirmed Booking
                </div>
              </div>

              <div>
                <div style={styles.fareLabel}>
                  Total Cost
                </div>

                <div style={styles.fareValue}>
                  ₹{Number(total_cost || 0).toLocaleString("en-IN")}
                </div>
              </div>
            </div>
          </section>

          {/* Boarding and contact */}
          <section
            className="tc-card"
            style={styles.card}
          >
            <div style={styles.sectionHeading}>
              <div
                className="tc-section-number"
                style={styles.sectionNumber}
              >
                02
              </div>

              <div>
                <h2
                  className="tc-section-title"
                  style={styles.sectionTitle}
                >
                  Boarding & Contact Details
                </h2>

                <p
                  className="tc-section-description"
                  style={styles.sectionDescription}
                >
                  Your boarding locations and
                  contact information
                </p>
              </div>
            </div>

            <div style={styles.detailsGrid}>
              <DetailItem
                label="Boarding Point"
                value={contact.boarding_point}
              />

              <DetailItem
                label="Dropping Point"
                value={contact.dropping_point}
              />

              <DetailItem
                label="Mobile Number"
                value={contact.mobile}
              />

              <DetailItem
                label="Email ID"
                value={contact.email}
              />
            </div>
          </section>

          {/* Passenger details */}
          <section
            className="tc-card"
            style={styles.card}
          >
            <div style={styles.sectionHeading}>
              <div
                className="tc-section-number"
                style={styles.sectionNumber}
              >
                03
              </div>

              <div>
                <h2
                  className="tc-section-title"
                  style={styles.sectionTitle}
                >
                  Passenger Details
                </h2>

                <p
                  className="tc-section-description"
                  style={styles.sectionDescription}
                >
                  Your confirmed passenger tickets
                </p>
              </div>
            </div>

            <div
              className="tc-table-wrap"
              style={styles.tableWrap}
            >
              <table
                className="tc-table"
                style={styles.table}
              >
                <thead>
                  <tr>
                    <th style={styles.th}>
                      Ticket ID
                    </th>

                    <th style={styles.th}>
                      Passenger Name
                    </th>

                    <th style={styles.th}>
                      Seat No
                    </th>

                    <th style={styles.th}>
                      Age
                    </th>

                    <th style={styles.th}>
                      Gender
                    </th>

                    <th style={styles.th}>
                      Ticket Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {passengers.map((p, idx) => (
                    <tr
                      key={`${p.ticket_id}-${p.seatNo}`}
                      style={{
                        backgroundColor:
                          idx % 2 === 0
                            ? "#ffffff"
                            : "#f8fbff",
                      }}
                    >
                      <td style={styles.td}>
                        {p.ticket_id}
                      </td>

                      <td style={styles.td}>
                        {p.fullName}
                      </td>

                      <td style={styles.td}>
                        <span
                          className="tc-seat-badge"
                          style={styles.seatBadge}
                        >
                          {p.seatNo}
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
                          className="tc-ticket-status"
                          style={styles.ticketStatus}
                        >
                          Confirmed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Existing actions */}
            <div
              className="tc-actions"
              style={styles.actions}
            >
              <button
                type="button"
                onClick={handlePrint}
                style={styles.printButton}
              >
                Print Ticket
              </button>

              <button
                type="button"
                onClick={() => navigate("/book-ticket")}
                style={styles.backButton}
              >
                Back to Trips
              </button>
            </div>
          </section>

          <div className="tc-footer" style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}

export default TicketConfirmPage;
