
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import LoginBackground2 from "../assets/LoginBackground2.jpg";

const COLORS = {
  navy: "#123665",
  dark: "#0b2547",
  blue: "#19477f",
  pale: "#f3f7fc",
  border: "#dce6f2",
  muted: "#687d98",
  white: "#ffffff",
};

export default function AddTripPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user"));

  const role =
    (user && (user.role || user.user_role)) || "";

  // Existing form state - unchanged
  const [form, setForm] = useState({
    service_no: "",
    reg_number: "",
    service_type: "",
    vehicle_make: "",
    vehicle_model: "",
    ac_coach: "N",
    source_locn: "",
    dest_locn: "",
    stop_seq: "",
    departure_date: "",
    departure_time: "",
    arrival_date: "",
    arrival_time: "",
    total_seats: "",
    available_seats: "",
    price: "",
    boarding_points: [{ point: "", seq: "" }],
    dropping_points: [{ point: "", seq: "" }],
  });

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  // Existing Agent access restriction - unchanged
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (role !== "Agent") {
      navigate("/home", {
        state: { user },
      });
    }
  }, [user, role, navigate]);

  if (!user || role !== "Agent") return null;

  // Existing input handler - unchanged
  const onChange = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({
      ...f,
      [name]: value,
    }));
  };

  // Existing boarding/dropping handlers - unchanged
  const updatePointRow = (key, idx, field, value) => {
    setForm((f) => {
      const rows = Array.isArray(f[key])
        ? [...f[key]]
        : [];

      const row = {
        ...(rows[idx] || { point: "", seq: "" }),
      };

      if (field === "point") {
        row.point = value.slice(0, 50);
      } else if (field === "seq") {
        if (value === "") {
          row.seq = "";
        } else {
          const num = Number(value);

          if (Number.isNaN(num)) return f;

          row.seq = Math.max(
            0,
            Math.min(99, num)
          ).toString();
        }
      }

      rows[idx] = row;

      return {
        ...f,
        [key]: rows,
      };
    });
  };

  const addPointRow = (key) => {
    setForm((f) => ({
      ...f,
      [key]: [
        ...(Array.isArray(f[key]) ? f[key] : []),
        { point: "", seq: "" },
      ],
    }));
  };

  const removePointRow = (key, idx) => {
    setForm((f) => {
      const rows = Array.isArray(f[key])
        ? [...f[key]]
        : [];

      if (rows.length <= 1) return f;

      rows.splice(idx, 1);

      return {
        ...f,
        [key]: rows,
      };
    });
  };

  // Existing submit logic and API - unchanged
  const onSubmit = async (e) => {
    e.preventDefault();

    setErr("");
    setOk("");

    const required = [
      "source_locn",
      "dest_locn",
      "stop_seq",
      "departure_date",
      "departure_time",
      "arrival_date",
      "arrival_time",
    ];

    for (const k of required) {
      if (!String(form[k]).trim()) {
        setErr(
          `Please fill ${k.replaceAll("_", " ")}`
        );
        return;
      }
    }

    if (!/^[YN]$/.test(form.ac_coach)) {
      setErr("ac_coach must be Y or N");
      return;
    }

    if (
      form.stop_seq !== "" &&
      isNaN(Number(form.stop_seq))
    ) {
      setErr("stop_seq must be a number");
      return;
    }

    if (
      form.total_seats !== "" &&
      isNaN(Number(form.total_seats))
    ) {
      setErr("total_seats must be a number");
      return;
    }

    if (
      form.available_seats !== "" &&
      isNaN(Number(form.available_seats))
    ) {
      setErr("available_seats must be a number");
      return;
    }

    if (
      form.price !== "" &&
      isNaN(Number(form.price))
    ) {
      setErr("price must be a number");
      return;
    }

    const seqBad = (rows) =>
      rows?.some(
        (r) =>
          r?.seq !== "" &&
          (r?.seq === null ||
            Number.isNaN(Number(r.seq)))
      );

    if (seqBad(form.boarding_points)) {
      setErr(
        "Boarding Points: sequence must be a number (0-99)"
      );
      return;
    }

    if (seqBad(form.dropping_points)) {
      setErr(
        "Dropping Points: sequence must be a number (0-99)"
      );
      return;
    }

    try {
      setSaving(true);

      const payload = { ...form };

      const { data } = await api.post(
        "/addTrip",
        payload
      );

      setOk(
        `Trip created. Trip ID: ${
          data?.trip?.trip_id ?? ""
        }`
      );
    } catch (e) {
      setErr(
        e?.response?.data?.message ||
          "Failed to create trip"
      );
    } finally {
      setSaving(false);
    }
  };

  // UI styles only
  const styles = {
    shell: {
      minHeight: "100vh",
      width: "100%",
      backgroundImage: `
        linear-gradient(
          105deg,
          rgba(11,37,71,0.96) 0%,
          rgba(18,54,101,0.91) 52%,
          rgba(17,46,80,0.85) 100%
        ),
        url(${LoginBackground2})
      `,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
      backgroundRepeat: "no-repeat",
      padding: "0px 0px 80px",
      boxSizing: "border-box",
      overflowX: "hidden",
      overflowY: "auto",
      touchAction: "auto",
      fontFamily: "'Segoe UI', Arial, sans-serif",
    },

    container: {
      width: "100%",
      maxWidth: 1180,
      margin: "0 auto",
    },

    hero: {
      textAlign: "center",
      marginBottom: 30,
    },

    eyebrow: {
      color: "#c9ddf4",
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      marginBottom: 12,
    },

    heroTitle: {
      color: COLORS.white,
      fontSize: 42,
      fontWeight: 800,
      margin: "0 0 12px",
      letterSpacing: "-1px",
    },

    heroText: {
      color: "#e2eaf5",
      fontSize: 15,
      lineHeight: 1.7,
      margin: 0,
    },

    canvas: {
      backgroundColor: COLORS.white,
      borderRadius: 18,
      border: `1px solid ${COLORS.border}`,
      boxShadow:
        "0 16px 45px rgba(0,0,0,0.16)",
      overflow: "hidden",
    },

    cardHeader: {
      padding: "28px 35px",
      background:
        "linear-gradient(110deg, #123665, #19477f)",
      display: "flex",
      alignItems: "center",
      gap: 15,
    },

    headerIcon: {
      width: 48,
      height: 48,
      borderRadius: 13,
      backgroundColor: "rgba(255,255,255,0.15)",
      border: "1px solid rgba(255,255,255,0.25)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },

    cardTitle: {
      color: COLORS.white,
      fontSize: 25,
      fontWeight: 800,
      margin: "0 0 6px",
    },

    cardSubtitle: {
      color: "#dce9f8",
      fontSize: 13,
      margin: 0,
      lineHeight: 1.5,
    },

    form: {
      padding: "35px 38px 40px",
      display: "grid",
      gap: 32,
    },

    section: {
      display: "grid",
      gap: 22,
    },

    sectionHeading: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      paddingBottom: 15,
      borderBottom: `1px solid ${COLORS.border}`,
    },

    sectionNumber: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: "#eaf2fc",
      color: COLORS.navy,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 12,
      fontWeight: 800,
    },

    sectionTitle: {
      color: COLORS.navy,
      fontSize: 17,
      fontWeight: 800,
      margin: 0,
    },

    grid2: {
      display: "grid",
      gridTemplateColumns:
        "repeat(2, minmax(0, 1fr))",
      gap: "22px 26px",
    },

    field: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      minWidth: 0,
    },

    label: {
      color: COLORS.dark,
      fontSize: 13,
      fontWeight: 700,
    },

    input: {
      width: "100%",
      minWidth: 0,
      height: 49,
      padding: "0 14px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      fontSize: 14,
      backgroundColor: COLORS.white,
      color: COLORS.dark,
      outline: "none",
      boxSizing: "border-box",
    },

    pointsSection: {
      display: "grid",
      gap: 15,
    },

    pointsHeading: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 12,
    },

    pointsTitle: {
      color: COLORS.navy,
      fontSize: 16,
      fontWeight: 800,
      margin: 0,
    },

    pointRow: {
      display: "grid",
      gridTemplateColumns:
        "minmax(0, 1fr) 120px 110px",
      gap: 15,
      alignItems: "end",
      padding: 17,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
      backgroundColor: "#f8fbff",
    },

    addBtn: {
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      border: "none",
      borderRadius: 9,
      padding: "10px 16px",
      fontSize: 13,
      fontWeight: 700,
      cursor: "pointer",
    },

    removeBtn: {
      color: COLORS.white,
      border: "none",
      borderRadius: 9,
      padding: "12px 14px",
      fontSize: 13,
      fontWeight: 700,
      cursor: "pointer",
    },

    message: {
      textAlign: "center",
      padding: "13px 18px",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 600,
    },

    btnRow: {
      display: "flex",
      justifyContent: "center",
      gap: 14,
      flexWrap: "wrap",
      marginTop: 5,
    },

    primaryBtn: {
      minWidth: 150,
      minHeight: 48,
      padding: "0 24px",
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      border: "none",
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 700,
      cursor: saving ? "not-allowed" : "pointer",
      opacity: saving ? 0.7 : 1,
    },

    secondaryBtn: {
      minWidth: 150,
      minHeight: 48,
      padding: "0 24px",
      backgroundColor: "#edf4fc",
      color: COLORS.navy,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
    },

    footer: {
      textAlign: "center",
      marginTop: 30,
      color: "#dbe8f7",
      fontSize: 12,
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
	  margin: "0px 0px 20px",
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
  };

  // Existing field binding, new UI styles
  const field = (label, name, props = {}) => (
    <div style={styles.field}>
      <label
        htmlFor={name}
        style={styles.label}
      >
        {label}
      </label>

      <input
        className="at-input"
        id={name}
        name={name}
        value={form[name]}
        onChange={onChange}
        style={styles.input}
        {...props}
      />
    </div>
  );

  // Existing dynamic points functionality, new UI
  const pointsSection = (title, key) => (
    <div style={styles.pointsSection}>
      <div style={styles.pointsHeading}>
        <h3 style={styles.pointsTitle}>
          {title}
        </h3>

        <button
          type="button"
          className="at-add-btn"
          onClick={() => addPointRow(key)}
          style={styles.addBtn}
        >
          + Add More
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gap: 12,
        }}
      >
        {(form[key] || []).map((row, idx) => (
          <div
            className="at-point-row"
            key={`${key}_${idx}`}
            style={styles.pointRow}
          >
            <div style={styles.field}>
              <label style={styles.label}>
                {title === "Boarding Points"
                  ? "Boarding Point"
                  : "Dropping Point"}{" "}
                #{idx + 1}
              </label>

              <input
                className="at-input"
                value={row?.point ?? ""}
                onChange={(e) =>
                  updatePointRow(
                    key,
                    idx,
                    "point",
                    e.target.value
                  )
                }
                maxLength={50}
                placeholder="Enter location"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Sequence
              </label>

              <input
                className="at-input"
                value={row?.seq ?? ""}
                onChange={(e) =>
                  updatePointRow(
                    key,
                    idx,
                    "seq",
                    e.target.value
                  )
                }
                type="number"
                inputMode="numeric"
                min={0}
                max={99}
                placeholder="0-99"
                style={styles.input}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <button
                type="button"
                onClick={() =>
                  removePointRow(key, idx)
                }
                disabled={
                  (form[key] || []).length <= 1
                }
                style={{
                  ...styles.removeBtn,
                  backgroundColor:
                    (form[key] || []).length <= 1
                      ? "#aab8c9"
                      : "#dc3545",
                  cursor:
                    (form[key] || []).length <= 1
                      ? "not-allowed"
                      : "pointer",
                }}
                title={
                  (form[key] || []).length <= 1
                    ? "At least one row required"
                    : "Remove"
                }
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const sectionHeading = (number, title) => (
    <div style={styles.sectionHeading}>
      <div style={styles.sectionNumber}>
        {number}
      </div>

      <h3 style={styles.sectionTitle}>
        {title}
      </h3>
    </div>
  );

  return (
    <div
      className="at-page"
      style={styles.shell}
    >
      <style>{`
        .at-page * {
          box-sizing: border-box;
        }

        .at-input:focus {
          border-color: #123665 !important;
          box-shadow:
            0 0 0 3px rgba(18,54,101,0.10);
        }

        .at-add-btn:hover,
        .at-primary-btn:hover:not(:disabled) {
          background-color: #19477f !important;
        }

        .at-secondary-btn:hover {
          background-color: #dce9f8 !important;
        }

        @media (max-width: 850px) {
          .at-grid2 {
            grid-template-columns: 1fr !important;
          }

          .at-point-row {
            grid-template-columns:
              minmax(0, 1fr) 110px !important;
          }

          .at-point-row > div:last-child {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 600px) {
          .at-page {
            padding: 30px 14px 55px !important;
            background-attachment: scroll !important;
          }

          .at-hero-title {
            font-size: 30px !important;
          }

          .at-card-header {
            padding: 24px 18px !important;
          }

          .at-form {
            padding: 24px 18px !important;
          }

          .at-grid2,
          .at-point-row {
            grid-template-columns: 1fr !important;
          }

          .at-point-row > div:last-child {
            grid-column: auto;
          }

          .at-btn-row {
            flex-direction: column;
          }

          .at-btn-row button {
            width: 100%;
          }
        }
      `}</style>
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

      <div style={styles.container}>
        {/* Hero heading */}
        <div style={styles.hero}>
          <div style={styles.eyebrow}>
            BLUBUS · TRIP MANAGEMENT
          </div>

          <h1
            className="at-hero-title"
            style={styles.heroTitle}
          >
            Add New Trip
          </h1>

          <p style={styles.heroText}>
            Create and manage a new bus
            service for your passengers.
          </p>
        </div>

        {/* Trip form card */}
        <div style={styles.canvas}>
          <div
            className="at-card-header"
            style={styles.cardHeader}
          >
            <div style={styles.headerIcon}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="3"
                  width="16"
                  height="17"
                  rx="3"
                />
                <path d="M4 11h16" />
                <path d="M8 16h2M14 16h2" />
                <path d="M7 20v2M17 20v2" />
              </svg>
            </div>

            <div>
              <h2 style={styles.cardTitle}>
                Enter Trip Details
              </h2>

              <p style={styles.cardSubtitle}>
                Fill in the service, route,
                schedule, and boarding information.
              </p>
            </div>
          </div>

          <form
            className="at-form"
            onSubmit={onSubmit}
            style={styles.form}
          >
            {/* Section 1: Bus information */}
            <section style={styles.section}>
              {sectionHeading(
                "01",
                "Bus & Service Information"
              )}

              <div
                className="at-grid2"
                style={styles.grid2}
              >
                {field(
                  "Service No",
                  "service_no"
                )}

                {field(
                  "Registration Number",
                  "reg_number"
                )}

                {field(
                  "Service Type",
                  "service_type"
                )}

                {field(
                  "Vehicle Make",
                  "vehicle_make"
                )}

                {field(
                  "Vehicle Model",
                  "vehicle_model"
                )}

                <div style={styles.field}>
                  <label
                    htmlFor="ac_coach"
                    style={styles.label}
                  >
                    AC Coach (Y/N)
                  </label>

                  <select
                    className="at-input"
                    id="ac_coach"
                    name="ac_coach"
                    value={form.ac_coach}
                    onChange={onChange}
                    style={styles.input}
                  >
                    <option value="Y">Y</option>
                    <option value="N">N</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Section 2: Route and schedule */}
            <section style={styles.section}>
              {sectionHeading(
                "02",
                "Route & Schedule"
              )}

              <div
                className="at-grid2"
                style={styles.grid2}
              >
                {field(
                  "Source",
                  "source_locn",
                  { required: true }
                )}

                {field(
                  "Destination",
                  "dest_locn",
                  { required: true }
                )}

                {field(
                  "Departure Date",
                  "departure_date",
                  {
                    type: "date",
                    required: true,
                  }
                )}

                {field(
                  "Departure Time (24h)",
                  "departure_time",
                  {
                    type: "time",
                    required: true,
                  }
                )}

                {field(
                  "Arrival Date",
                  "arrival_date",
                  {
                    type: "date",
                    required: true,
                  }
                )}

                {field(
                  "Arrival Time (24h)",
                  "arrival_time",
                  {
                    type: "time",
                    required: true,
                  }
                )}
              </div>
            </section>

            {/* Section 3: Seats and pricing */}
            <section style={styles.section}>
              {sectionHeading(
                "03",
                "Seats & Pricing"
              )}

              <div
                className="at-grid2"
                style={styles.grid2}
              >
                {field(
                  "Stop Seq",
                  "stop_seq",
                  {
                    type: "number",
                    inputMode: "numeric",
                    required: true,
                  }
                )}

                {field(
                  "Total Seats",
                  "total_seats",
                  {
                    type: "number",
                    inputMode: "numeric",
                  }
                )}

                {field(
                  "Available Seats",
                  "available_seats",
                  {
                    type: "number",
                    inputMode: "numeric",
                    placeholder:
                      "Defaults to Total Seats",
                  }
                )}

                {field(
                  "Price",
                  "price",
                  {
                    type: "number",
                    step: "0.01",
                    inputMode: "decimal",
                  }
                )}
              </div>
            </section>

            {/* Section 4: Boarding points */}
            <section style={styles.section}>
              {sectionHeading(
                "04",
                "Boarding Information"
              )}

              {pointsSection(
                "Boarding Points",
                "boarding_points"
              )}
            </section>

            {/* Section 5: Dropping points */}
            <section style={styles.section}>
              {sectionHeading(
                "05",
                "Dropping Information"
              )}

              {pointsSection(
                "Dropping Points",
                "dropping_points"
              )}
            </section>

            {/* Existing success/error messages */}
            {err && (
              <div
                style={{
                  ...styles.message,
                  backgroundColor: "#fff1f2",
                  color: "#b91c1c",
                  border: "1px solid #fecdd3",
                }}
              >
                {err}
              </div>
            )}

            {ok && (
              <div
                style={{
                  ...styles.message,
                  backgroundColor: "#ecfdf5",
                  color: "#047857",
                  border: "1px solid #a7f3d0",
                }}
              >
                {ok}
              </div>
            )}

            {/* Existing actions */}
            <div
              className="at-btn-row"
              style={styles.btnRow}
            >
              <button
                className="at-primary-btn"
                type="submit"
                disabled={saving}
                style={styles.primaryBtn}
              >
                {saving
                  ? "Saving…"
                  : "Save Trip"}
              </button>

              <button
                className="at-secondary-btn"
                type="button"
                onClick={() =>
                  navigate("/book-ticket", {
                    state: { user },
                  })
                }
                style={styles.secondaryBtn}
              >
                Back
              </button>
            </div>
          </form>
        </div>

        <div style={styles.footer}>
          © BluBus · Travel made simple
        </div>
      </div>
    </div>
  );
}
