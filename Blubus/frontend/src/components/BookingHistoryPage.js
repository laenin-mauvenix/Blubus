
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import api from "../api/axios";

/* ---------- Existing helpers ---------- */

const norm = (s = "") =>
  String(s).trim().toLowerCase();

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

const fmtDateTime = (ts) => {
  const d = parseAsISTWallClock(ts);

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

const getTs = (v) => {
  const d = parseAsISTWallClock(v);
  return d ? d.getTime() : null;
};

/* ---------- Theme ---------- */

const COLORS = {
  navy: "#123665",
  dark: "#0b2547",
  blue: "#19477f",
  pale: "#f3f7fc",
  border: "#dce6f2",
  muted: "#687d98",
  white: "#ffffff",
};

const TABS = [
  { id: "confirmed", label: "Confirmed Trips" },
  { id: "completed", label: "Completed Trips" },
  { id: "cancelled", label: "Cancelled Trips" },
];

/* ---------- Page ---------- */

export default function BookingHistoryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const user =
    location.state?.user ||
    JSON.parse(
      sessionStorage.getItem("user") || "null"
    );

  const email = user?.email || "";
  const mobile = user?.mobile || "";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tabFromUrl = (
    searchParams.get("tab") || ""
  ).toLowerCase();

  const activeTab = [
    "confirmed",
    "completed",
    "cancelled",
  ].includes(tabFromUrl)
    ? tabFromUrl
    : "confirmed";

  const firstLoadRef = useRef(true);

  /* ---------- Existing fetch logic ---------- */

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    let alive = true;

    (async () => {
      try {
        if (firstLoadRef.current) {
          setLoading(true);
        }

        setError("");

        const resp = await api.get(
          "/bookingHistory",
          {
            params: { email, mobile },
          }
        );

        const raw = resp?.data;

        const data = Array.isArray(raw)
          ? raw
          : raw?.rows || raw?.data || [];

        if (alive) {
          setRows(data);
        }
      } catch (e) {
        console.error(e);

        if (alive) {
          setError(
            "Failed to load booking history."
          );
        }
      } finally {
        if (alive && firstLoadRef.current) {
          firstLoadRef.current = false;
          setLoading(false);
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, [navigate, email, mobile, user]);

  /* ---------- Existing filter logic ---------- */

  const filteredRows = useMemo(() => {
    const now = Date.now();

    return rows.filter((r) => {
      const status = norm(r.booking_status);

      const isConf =
        status === "confirmed" ||
        status === "partially cancelled";

      const isCancelled =
        status === "cancelled";

      const ts =
        getTs(
          r.arrival_time || r.arrival_date
        ) ??
        getTs(
          r.departure_time || r.departure_date
        );

      if (activeTab === "cancelled") {
        return isCancelled;
      }

      if (activeTab === "confirmed") {
        return isConf && (!ts || ts > now);
      }

      if (activeTab === "completed") {
        return isConf && ts && ts <= now;
      }

      return true;
    });
  }, [rows, activeTab]);

  /* ---------- Existing navigation ---------- */

  const openBookingDetails = (bookingId) => {
    const booking = rows.find(
      (r) => r.booking_id === bookingId
    );

    navigate(
      `/ticket-details/${bookingId}`,
      {
        state: { user, booking },
      }
    );
  };

  const toWithTab = (id) => {
    const next = new URLSearchParams(
      searchParams
    );

    next.set("tab", id);

    return {
      pathname: location.pathname,
      search: `?${next}`,
    };
  };

  /* ---------- UI styles ---------- */

  const styles = {
    page: {
      minHeight: "100vh",
      background: COLORS.pale,
      fontFamily:
        "'Segoe UI', Arial, sans-serif",
      color: COLORS.dark,
      overflowX: "auto",
    },

    header: {
      background: COLORS.white,
      borderBottom:
        `1px solid ${COLORS.border}`,
      padding: "20px 6%",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 16,
    },

    brand: {
      color: COLORS.navy,
      fontSize: 31,
      fontWeight: 800,
      letterSpacing: "-1.5px",
    },

    tagline: {
      fontSize: 14,
      color: COLORS.muted,
    },

    hero: {
      background:
        "linear-gradient(110deg, #102c50 0%, #21476f 65%, #355879 100%)",
      padding: "60px 24px 115px",
      textAlign: "center",
      color: COLORS.white,
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2.5px",
      color: "#c8d8eb",
      marginBottom: 14,
    },

    heroTitle: {
      margin: "0 0 14px",
      fontSize: "clamp(30px, 4vw, 44px)",
      fontWeight: 800,
      letterSpacing: "-1px",
    },

    heroText: {
      margin: 0,
      fontSize: 16,
      lineHeight: 1.8,
      color: "#dce7f4",
    },

    container: {
      maxWidth: 1450,
      margin: "-65px auto 0",
      padding: "0 24px 65px",
      position: "relative",
    },

    card: {
      background: COLORS.white,
      borderRadius: 20,
      border:
        `1px solid ${COLORS.border}`,
      boxShadow:
        "0 18px 55px rgba(14, 39, 73, 0.13)",
      overflow: "hidden",
    },

    cardTop: {
      padding: "30px 32px 24px",
      borderBottom:
        `1px solid ${COLORS.border}`,
    },

    cardTitle: {
      margin: "0 0 8px",
      fontSize: 24,
      fontWeight: 800,
      color: COLORS.dark,
    },

    cardDescription: {
      margin: 0,
      fontSize: 14,
      color: COLORS.muted,
      lineHeight: 1.7,
    },

    tabs: {
      display: "flex",
      flexWrap: "wrap",
      gap: 12,
      marginTop: 26,
    },

    tab: (id) => ({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "13px 22px",
      borderRadius: 10,
      textDecoration: "none",
      fontSize: 14,
      fontWeight: 700,
      background:
        activeTab === id
          ? COLORS.blue
          : "#eef3fa",
      color:
        activeTab === id
          ? COLORS.white
          : COLORS.navy,
      border:
        activeTab === id
          ? `1px solid ${COLORS.blue}`
          : `1px solid ${COLORS.border}`,
      boxShadow:
        activeTab === id
          ? "0 6px 15px rgba(25, 71, 127, 0.15)"
          : "none",
      transition: "all 0.2s ease",
    }),

    tableWrap: {
      overflowX: "auto",
      width: "100%",
    },

    table: {
      width: "100%",
      minWidth: 1180,
      borderCollapse: "collapse",
      textAlign: "left",
    },

    th: {
      padding: "18px 17px",
      background: COLORS.navy,
      color: COLORS.white,
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: "nowrap",
    },

    td: {
      padding: "20px 17px",
      fontSize: 14,
      color: COLORS.dark,
      borderBottom:
        "1px solid #e8eef6",
      verticalAlign: "middle",
      lineHeight: 1.6,
    },

    bookingButton: {
      background: "none",
      border: "none",
      color: COLORS.blue,
      textDecoration: "underline",
      textUnderlineOffset: 3,
      cursor: "pointer",
      padding: 0,
      fontSize: 14,
      fontWeight: 800,
      fontFamily: "inherit",
    },

    messageBox: {
      padding: "60px 24px",
      textAlign: "center",
    },

    footer: {
      padding: "22px 24px",
      textAlign: "center",
      fontSize: 12,
      color: "#91a3bb",
      borderTop:
        `1px solid ${COLORS.border}`,
    },
  };

  const getStatusStyle = (status) => {
    const value = norm(status);

    if (value === "cancelled") {
      return {
        background: "#fcecec",
        color: "#b42332",
      };
    }

    if (value === "partially cancelled") {
      return {
        background: "#fff3df",
        color: "#966000",
      };
    }

    if (activeTab === "completed") {
      return {
        background: "#eaf0fb",
        color: COLORS.navy,
      };
    }

    return {
      background: "#e9f7ef",
      color: "#227348",
    };
  };

  if (!user) return null;

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div
		  style={{
			...styles.brand,
			cursor: "pointer",
		  }}
		  onClick={() => navigate("/book-ticket")}
		>
		  BluBus
		</div>

        <div style={styles.tagline}>
          Your journey, our priority
        </div>
      </header>

      {/* HERO SECTION */}
      <section style={styles.hero}>
        <div style={styles.eyebrow}>
          WELCOME TO BLUBUS
        </div>

        <h1 style={styles.heroTitle}>
          Your journeys, all in one place.
        </h1>

        <p style={styles.heroText}>
          View your bookings, revisit past trips,
          and stay informed about your journeys.
        </p>
      </section>

      {/* MAIN CONTENT */}
      <main style={styles.container}>
        <div style={styles.card}>
          {/* CARD HEADER */}
          <div style={styles.cardTop}>
            <h2 style={styles.cardTitle}>
              My Booking History
            </h2>

            <p style={styles.cardDescription}>
              Track and manage your bus
              journeys with BluBus.
            </p>

            {/* EXISTING TAB NAVIGATION */}
            <nav
              style={styles.tabs}
              aria-label="Booking categories"
            >
              {TABS.map((tab) => (
                <Link
                  key={tab.id}
                  to={toWithTab(tab.id)}
                  style={styles.tab(tab.id)}
                  aria-current={
                    activeTab === tab.id
                      ? "page"
                      : undefined
                  }
                >
                  {tab.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* RESULTS TABLE */}
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>
                    Booking ID
                  </th>

                  <th style={styles.th}>
                    Source
                  </th>

                  <th style={styles.th}>
                    Destination
                  </th>

                  <th style={styles.th}>
                    Departure Time
                  </th>

                  <th style={styles.th}>
                    Arrival Time
                  </th>

                  <th style={styles.th}>
                    Booked On
                  </th>

                  <th style={styles.th}>
                    AC Coach
                  </th>

                  <th style={styles.th}>
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {/* LOADING */}
                {loading && (
                  <tr>
                    <td
                      colSpan={8}
                      style={styles.messageBox}
                    >
                      <div
                        style={{
                          fontSize: 18,
                          fontWeight: 700,
                          color: COLORS.navy,
                          marginBottom: 8,
                        }}
                      >
                        Loading your bookings...
                      </div>

                      <div
                        style={{
                          color: COLORS.muted,
                          fontSize: 14,
                        }}
                      >
                        Please wait while we
                        retrieve your journeys.
                      </div>
                    </td>
                  </tr>
                )}

                {/* ERROR */}
                {!loading && error && (
                  <tr>
                    <td
                      colSpan={8}
                      style={styles.messageBox}
                    >
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 800,
                          color: "#b42332",
                          marginBottom: 10,
                        }}
                      >
                        Unable to load bookings
                      </div>

                      <p
                        style={{
                          color: COLORS.muted,
                          margin: 0,
                        }}
                      >
                        {error}
                      </p>
                    </td>
                  </tr>
                )}

                {/* EMPTY STATE */}
                {!loading &&
                  !error &&
                  filteredRows.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        style={styles.messageBox}
                      >
                        <div
                          style={{
                            fontSize: 42,
                            marginBottom: 14,
                          }}
                        >
                          🚌
                        </div>

                        <h3
                          style={{
                            fontSize: 21,
                            fontWeight: 800,
                            color: COLORS.navy,
                            margin: "0 0 10px",
                          }}
                        >
                          No bookings found
                        </h3>

                        <p
                          style={{
                            color: COLORS.muted,
                            fontSize: 14,
                            margin: 0,
                            lineHeight: 1.7,
                          }}
                        >
                          There are no bookings
                          available in this category.
                        </p>
                      </td>
                    </tr>
                  )}

                {/* BOOKING ROWS */}
                {filteredRows.map((r, idx) => (
                  <tr
                    key={r.booking_id ?? idx}
                    style={{
                      background:
                        idx % 2 === 0
                          ? COLORS.white
                          : "#fafcff",
                    }}
                  >
                    <td style={styles.td}>
                      <button
                        type="button"
                        onClick={() =>
                          openBookingDetails(
                            r.booking_id
                          )
                        }
                        style={
                          styles.bookingButton
                        }
                      >
                        {r.booking_id}
                      </button>
                    </td>

                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 700,
                      }}
                    >
                      {r.source}
                    </td>

                    <td
                      style={{
                        ...styles.td,
                        fontWeight: 700,
                      }}
                    >
                      {r.destination}
                    </td>

                    <td style={styles.td}>
                      {fmtDateTime(
                        r.departure_time ||
                          r.departure_date
                      )}
                    </td>

                    <td style={styles.td}>
                      {fmtDateTime(
                        r.arrival_time ||
                          r.arrival_date
                      )}
                    </td>

                    <td style={styles.td}>
                      {fmtDateTime(
                        r.booked_date_time
                      )}
                    </td>

                    <td style={styles.td}>
                      {r.ac_coach || ""}
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...getStatusStyle(
                            r.booking_status
                          ),
                          display: "inline-block",
                          padding: "7px 12px",
                          borderRadius: 20,
                          fontSize: 12,
                          fontWeight: 700,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {r.booking_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}
          <div style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}
