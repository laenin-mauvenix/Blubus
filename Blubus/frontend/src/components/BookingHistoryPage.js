// src/components/BookingHistoryPage.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
//import axios from "axios";
import api from "../api/axios";

/* ---------- helpers ---------- */
const norm = (s = "") => String(s).trim().toLowerCase();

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

const fmtDateTime = (ts) => {
  const d = parseAsISTWallClock(ts);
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

const getTs = (v) => {
  const d = parseAsISTWallClock(v);
  return d ? d.getTime() : null;
};


/* ---------- page ---------- */
export default function BookingHistoryPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user") || "null");

  const email = user?.email || "";
  const mobile = user?.mobile || "";

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tabFromUrl = (searchParams.get("tab") || "").toLowerCase();
  const activeTab = ["confirmed", "completed", "cancelled"].includes(tabFromUrl)
    ? tabFromUrl
    : "confirmed";

  const firstLoadRef = useRef(true);

  /* ---------- fetch ---------- */
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    let alive = true;

    (async () => {
      try {
        if (firstLoadRef.current) setLoading(true);
        setError("");

        //const API_BASE_URL = "";

        //const resp = await axios.get(`${API_BASE_URL}/api/bookingHistory`, {
        const resp = await api.get("/bookingHistory", {
          params: { email, mobile },
        });

        const raw = resp?.data;
        const data = Array.isArray(raw) ? raw : raw?.rows || raw?.data || [];

        if (alive) setRows(data);
      } catch (e) {
        console.error(e);
        if (alive) setError("Failed to load booking history.");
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

  /* ---------- filter ---------- */
  const filteredRows = useMemo(() => {
    const now = Date.now();
    return rows.filter((r) => {
      const status = norm(r.booking_status);
      const isConf = status === "confirmed" || status === "partially cancelled";
      const isCancelled = status === "cancelled";

      const ts =
        getTs(r.arrival_time || r.arrival_date) ??
        getTs(r.departure_time || r.departure_date);

      if (activeTab === "cancelled") return isCancelled;
      if (activeTab === "confirmed") return isConf && (!ts || ts > now);
      if (activeTab === "completed") return isConf && ts && ts <= now;

      return true;
    });
  }, [rows, activeTab]);

  if (!user) return null;

  /* ---------- navigation ---------- */
  const openBookingDetails = (bookingId) => {
    const booking = rows.find((r) => r.booking_id === bookingId);
    navigate(`/ticket-details/${bookingId}`, {
      state: { user, booking },
    });
  };

  /* ---------- tabs ---------- */
  const tabLinkStyle = (id) => ({
    padding: "10px 16px",
    borderRadius: 20,
    fontWeight: 600,
    textDecoration: "none",
    background: activeTab === id ? "#0b66d6" : "#e9f1ff",
    color: activeTab === id ? "#fff" : "#0b66d6",
  });

  const toWithTab = (id) => {
    const next = new URLSearchParams(searchParams);
    next.set("tab", id);
    return { pathname: location.pathname, search: `?${next}` };
  };

  /* ---------- layout ---------- */
  const CANVAS_WIDTH = 1380;
  const GRID_COLS =
    "140px 150px 150px 190px 190px 190px 90px 120px";
  const COL_GAP = "18px";

  return (
    <div style={{ minHeight: "100vh", background: "#f0f9ff", padding: 24 }}>
      <div style={{ width: CANVAS_WIDTH, margin: "0 auto" }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginBottom: 16 }}>
          <Link to={toWithTab("confirmed")} style={tabLinkStyle("confirmed")}>
            Confirmed Trips
          </Link>
          <Link to={toWithTab("completed")} style={tabLinkStyle("completed")}>
            Completed Trips
          </Link>
          <Link to={toWithTab("cancelled")} style={tabLinkStyle("cancelled")}>
            Cancelled Trips
          </Link>
        </div>

        {/* Table */}
        <div style={{ background: "#fff", borderRadius: 8, boxShadow: "0 2px 10px rgba(0,0,0,0.08)" }}>
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: GRID_COLS,
              columnGap: COL_GAP,
              background: "#0b66d6",
              color: "#fff",
              padding: "12px 16px",
              fontWeight: 600,
            }}
          >
            <div>Booking ID</div>
            <div>Source</div>
            <div>Destination</div>
            <div>Departure Time</div>
            <div>Arrival Time</div>
            <div>Booked On</div>
            <div>AC Coach</div>
            <div>Status</div>
          </div>

          {/* Body */}
          {loading && <div style={{ padding: 16 }}>Loading...</div>}
          {!loading && error && <div style={{ padding: 16, color: "red" }}>{error}</div>}
          {!loading && !error && filteredRows.length === 0 && (
            <div style={{ padding: 16 }}>No bookings found.</div>
          )}

          {filteredRows.map((r, idx) => (
            <div
              key={r.booking_id ?? idx}
              style={{
                display: "grid",
                gridTemplateColumns: GRID_COLS,
                columnGap: COL_GAP,
                padding: "14px 20px",
                borderTop: "1px solid #e9eef6",
                fontSize: 15,
              }}
            >
              <div>
                <button
                  type="button"
                  onClick={() => openBookingDetails(r.booking_id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#1677ff",
                    textDecoration: "underline",
                    cursor: "pointer",
                    padding: 0,
                    fontSize: "inherit",
                  }}
                >
                  {r.booking_id}
                </button>
              </div>

              <div>{r.source}</div>
              <div>{r.destination}</div>
              <div>{fmtDateTime(r.departure_time || r.departure_date)}</div>
              <div>{fmtDateTime(r.arrival_time || r.arrival_date)}</div>
              <div>{fmtDateTime(r.booked_date_time)}</div>
              <div>{r.ac_coach || ""}</div>
              <div>{r.booking_status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
