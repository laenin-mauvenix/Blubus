
import React, { useEffect, useMemo, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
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

// Display-only component
function DetailItem({ label, value }) {
  return (
    <div className="tcan-detail-item">
      <span className="tcan-detail-label">
        {label}
      </span>

      <span className="tcan-detail-value">
        {value ?? ""}
      </span>
    </div>
  );
}

export default function TicketCancelPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Existing data handling
  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user"));

  const booking = location.state?.booking || null;

  const passengersFromState =
    location.state?.passengers || null;

  const [passengers, setPassengers] = useState(
    passengersFromState || []
  );

  const [loading, setLoading] = useState(
    !passengersFromState
  );

  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selected, setSelected] = useState(
    () => new Set()
  );

  const allIds = useMemo(
    () => passengers.map((p) => p.ticket_id),
    [passengers]
  );

  const allSelected = useMemo(
    () =>
      passengers.length > 0 &&
      selected.size === passengers.length,
    [passengers, selected]
  );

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

    if (!passengersFromState) {
      (async () => {
        try {
          setLoading(true);
          setErr("");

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
    }
  }, [
    user,
    bookingId,
    navigate,
    passengersFromState,
    api.defaults.baseURL,
  ]);

  // Responsive layout only
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, []);

  // Existing individual selection - unchanged
  const toggleOne = (ticketId) => {
    setSelected((prev) => {
      const next = new Set(prev);

      next.has(ticketId)
        ? next.delete(ticketId)
        : next.add(ticketId);

      return next;
    });
  };

  // Existing select-all behavior - unchanged
  const toggleAll = () => {
    setSelected((prev) => {
      if (passengers.length === 0) return prev;

      return prev.size === passengers.length
        ? new Set()
        : new Set(allIds);
    });
  };

  // Existing cancellation API and navigation - unchanged
  const handleConfirmCancel = async () => {
    if (selected.size === 0) return;

    try {
      setSubmitting(true);
      setErr("");

      const CANCEL_API =
        `/loadTicketDetails/${bookingId}/cancel`;

      const payload = {
        booking_id: bookingId,
        trip_id: booking?.trip_id,
        items: passengers
          .filter((p) =>
            selected.has(p.ticket_id)
          )
          .map((p) => ({
            ticket_id: p.ticket_id,
            seat_no: p.seat_no,
          })),
      };

      const { data } = await api.post(
        CANCEL_API,
        payload
      );

      navigate(`/ticket-details/${bookingId}`, {
        state: {
          user,
          booking: data.booking,
        },
        replace: true,
      });
    } catch (e) {
      console.error(e);

      setErr(
        "Cancellation failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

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
      padding: isMobile
        ? "0 20px"
        : "0 7%",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: COLORS.white,
      boxShadow:
        "0 2px 14px rgba(15,23,42,0.06)",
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
      boxShadow:
        "0 14px 38px rgba(0,0,0,0.12)",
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
      backgroundColor:
        "rgba(255,255,255,0.14)",
      border:
        "1px solid rgba(255,255,255,0.30)",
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
      minWidth: 850,
      borderCollapse: "collapse",
    },

    th: {
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      textAlign: "left",
      padding: "16px 14px",
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: "nowrap",
    },

    td: {
      padding: "16px 14px",
      borderBottom:
        `1px solid ${COLORS.border}`,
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

    checkbox: {
      width: 17,
      height: 17,
      accentColor: COLORS.navy,
      cursor: "pointer",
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

    cancelButton: {
      minHeight: 48,
      padding: "0 28px",
      border: "1px solid #b42332",
      borderRadius: 10,
      backgroundColor: "#b42332",
      color: COLORS.white,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow:
        "0 8px 18px rgba(180,35,50,0.15)",
    },

    disabledButton: {
      minHeight: 48,
      padding: "0 28px",
      border: "1px solid #c9d8ed",
      borderRadius: 10,
      backgroundColor: "#a8bddb",
      color: COLORS.white,
      fontSize: 14,
      fontWeight: 700,
      cursor: "not-allowed",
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
    <div className="tcan-page" style={styles.page}>
      <style>{`
        .tcan-detail-item {
          padding: 15px 17px;
          background: #f7faff;
          border: 1px solid #dce6f2;
          border-radius: 11px;
          min-width: 0;
          box-sizing: border-box;
        }

        .tcan-detail-label {
          display: block;
          color: #64748b;
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 7px;
        }

        .tcan-detail-value {
          display: block;
          color: #0c2546;
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }

        .tcan-table tbody tr:hover {
          background-color: #f1f6fd !important;
        }

        .tcan-table input[type="checkbox"] {
          accent-color: #123B70;
        }

        .tcan-cancel-button:not(:disabled):hover {
          background-color: #92202c !important;
        }

        .tcan-back-button:hover {
          background-color: #dce9f8 !important;
        }

        @media (max-width: 768px) {
          .tcan-table th,
          .tcan-table td {
            padding: 12px 10px !important;
          }
        }
      `}</style>

      {/* Header */}
      <header
        className="tcan-header"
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

      <main className="tcan-main" style={styles.main}>
        <div
          className="tcan-container"
          style={styles.container}
        >
          {/* Hero */}
          <div
            className="tcan-hero"
            style={styles.hero}
          >
            <div style={styles.eyebrow}>
              BLUBUS · BOOKING MANAGEMENT
            </div>

            <h1 style={styles.heroTitle}>
              Cancel Tickets
            </h1>

            <p style={styles.heroText}>
              Review your booking and select the
              passengers whose tickets you want to cancel.
            </p>
          </div>

          {/* Booking summary */}
          {booking && (
            <section
              className="tcan-card"
              style={styles.card}
            >
              <div style={styles.sectionHeading}>
                <div style={styles.sectionNumber}>
                  01
                </div>

                <div>
                  <h2 style={styles.sectionTitle}>
                    Booking Details
                  </h2>

                  <p style={styles.sectionDescription}>
                    Review your journey information
                    before cancelling.
                  </p>
                </div>
              </div>

              {/* Booking ID and status */}
              <div style={styles.bookingBanner}>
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
              <div style={styles.route}>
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
                  value={fmtDate(
                    booking.departure_date ||
                      booking.departure_time
                  )}
                />

                <DetailItem
                  label="Arrival Date"
                  value={fmtDate(
                    booking.arrival_date ||
                      booking.arrival_time
                  )}
                />

                <DetailItem
                  label="Departure Time"
                  value={fmtTime(
                    booking.departure_time
                  )}
                />

                <DetailItem
                  label="Arrival Time"
                  value={fmtTime(
                    booking.arrival_time
                  )}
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
                  value={fmtDT(new Date())}
                />
              </div>

              {/* Total fare */}
              <div style={styles.fareBox}>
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
          )}

          {/* Passenger selection */}
          <section
            className="tcan-card"
            style={styles.card}
          >
            <div style={styles.sectionHeading}>
              <div style={styles.sectionNumber}>
                {booking ? "02" : "01"}
              </div>

              <div>
                <h2 style={styles.sectionTitle}>
                  Select Passengers to Cancel
                </h2>

                <p style={styles.sectionDescription}>
                  Select individual tickets or use the
                  checkbox in the header to select all.
                </p>
              </div>
            </div>

            <div
              className="tcan-table-wrap"
              style={styles.tableWrap}
            >
              <table
                className="tcan-table"
                style={styles.table}
              >
                <thead>
                  <tr>
                    <th style={styles.th}>
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        aria-label="Select all"
                        style={styles.checkbox}
                      />
                    </th>

                    <th style={styles.th}>
                      Ticket ID
                    </th>

                    <th style={styles.th}>
                      Passenger Name
                    </th>

                    <th style={styles.th}>
                      Seat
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
                  {!loading &&
                    !err &&
                    passengers.map((p, i) => {
                      const checked = selected.has(
                        p.ticket_id
                      );

                      return (
                        <tr
                          key={p.ticket_id ?? i}
                          style={{
                            backgroundColor:
                              checked
                                ? "#edf4fc"
                                : i % 2 === 0
                                ? "#ffffff"
                                : "#f8fbff",
                          }}
                        >
                          <td style={styles.td}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleOne(p.ticket_id)
                              }
                              aria-label={`Select ticket ${p.ticket_id}`}
                              style={styles.checkbox}
                            />
                          </td>

                          <td style={styles.td}>
                            {p.ticket_id}
                          </td>

                          <td style={styles.td}>
                            {p.passenger_name}
                          </td>

                          <td style={styles.td}>
                            <span style={styles.seatBadge}>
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
                            <span style={styles.ticketStatus}>
                              {p.ticket_status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>

              {/* Existing states */}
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

            {/* Selection summary - display only */}
            {!loading &&
              !err &&
              passengers.length > 0 && (
                <div
                  style={{
                    marginTop: 18,
                    padding: "15px 18px",
                    backgroundColor: "#f7faff",
                    border: `1px solid ${COLORS.border}`,
                    borderRadius: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      color: COLORS.muted,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Selected Tickets
                  </span>

                  <span
                    style={{
                      color: COLORS.navy,
                      fontSize: 15,
                      fontWeight: 800,
                    }}
                  >
                    {selected.size} of {passengers.length}
                  </span>
                </div>
              )}

            {/* Existing actions */}
            <div style={styles.actions}>
              <button
                className="tcan-cancel-button"
                type="button"
                onClick={handleConfirmCancel}
                disabled={
                  selected.size === 0 ||
                  submitting
                }
                style={
                  selected.size === 0 || submitting
                    ? styles.disabledButton
                    : styles.cancelButton
                }
              >
                {submitting
                  ? "Cancelling…"
                  : "Confirm Cancellation"}
              </button>

              <button
                className="tcan-back-button"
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

          <div
            className="tcan-footer"
            style={styles.footer}
          >
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}
