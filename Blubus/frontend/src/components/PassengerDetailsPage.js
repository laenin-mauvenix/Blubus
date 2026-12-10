
import React, { useEffect, useMemo, useState } from "react";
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

function PassengerDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { trip, selectedSeats, user: navUser } = location.state || {};

  // Existing user resolution
  const resolvedUser =
    navUser || JSON.parse(sessionStorage.getItem("user") || "null");

  const [contact, setContact] = useState({
    boarding_point: "",
    dropping_point: "",
    email: resolvedUser?.email || "",
    mobile: resolvedUser?.mobile || "",
  });

  const [passengers, setPassengers] = useState([]);

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 768
      : false
  );

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/;

  // Responsive layout only
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Existing passenger initialization
  useEffect(() => {
    if (!trip || !selectedSeats || selectedSeats.length === 0) {
      navigate("/book-ticket");
      return;
    }

    const rows = selectedSeats.map((s) => ({
      seatNo: String(s),
      fullName: "",
      age: "",
      gender: "",
    }));

    setPassengers(rows);
  }, [trip, selectedSeats, navigate]);

  // Existing contact handler
  const handleContactChange = (e) => {
    const { name, value } = e.target;

    setContact((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Existing passenger handler
  const handlePassengerChange = (index, field, value) => {
    setPassengers((prev) => {
      const copy = [...prev];

      copy[index] = {
        ...copy[index],
        [field]: value,
      };

      return copy;
    });
  };

  // Existing boarding point processing
  const boardingOptions = useMemo(() => {
    const arr = trip?.boarding_points || [];

    return arr
      .map((x, i) => {
        if (typeof x === "string") {
          return {
            value: x,
            label: x,
            seq: i + 1,
          };
        }

        return {
          value: x.point ?? x.boarding_point ?? "",
          label: `${x.seq ?? i + 1}. ${
            x.point ?? x.boarding_point ?? ""
          }`,
          seq: x.seq ?? i + 1,
        };
      })
      .filter((o) => o.value);
  }, [trip]);

  // Existing dropping point processing
  const droppingOptions = useMemo(() => {
    const arr = trip?.dropping_points || [];

    return arr
      .map((x, i) => {
        if (typeof x === "string") {
          return {
            value: x,
            label: x,
            seq: i + 1,
          };
        }

        return {
          value: x.point ?? x.dropping_point ?? "",
          label: `${x.seq ?? i + 1}. ${
            x.point ?? x.dropping_point ?? ""
          }`,
          seq: x.seq ?? i + 1,
        };
      })
      .filter((o) => o.value);
  }, [trip]);

  // Existing default boarding/dropping selection
  useEffect(() => {
    setContact((prev) => {
      const next = { ...prev };

      if (!next.boarding_point && boardingOptions.length > 0) {
        next.boarding_point = boardingOptions[0].value;
      }

      if (!next.dropping_point && droppingOptions.length > 0) {
        next.dropping_point = droppingOptions[0].value;
      }

      return next;
    });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardingOptions.length, droppingOptions.length]);

  // Existing booking validation and navigation
  const submitBooking = (e) => {
    e.preventDefault();

    if (!contact.boarding_point || !contact.dropping_point) {
      alert("Please select Boarding Point and Dropping Point.");
      return;
    }

    if (!contact.mobile || !contact.email) {
      alert("Please enter mobile and email.");
      return;
    }

    if (!mobileRegex.test(contact.mobile)) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }

    if (!emailRegex.test(contact.email)) {
      alert("Please enter a valid email address");
      return;
    }

    for (const p of passengers) {
      if (!p.fullName || !p.age || !p.gender) {
        alert("Please fill all passenger details.");
        return;
      }
    }

    navigate("/passenger-review", {
      state: {
        trip,
        contact,
        passengers,
        selectedSeats,
      },
    });
  };

  if (!trip) return null;

  // Existing IST date/time logic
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

  const fmtDate = (ts) => {
    const d = parseAsISTWallClock(ts);

    return d
      ? new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
        }).format(d)
      : "";
  };

  const fmtTime = (ts) => {
    const d = parseAsISTWallClock(ts);

    return d
      ? new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(d)
      : "";
  };

  // Styling only
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      boxSizing: "border-box",
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: COLORS.dark,
      backgroundColor: COLORS.pale,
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
      padding: isMobile ? "35px 15px 60px" : "55px 5% 85px",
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
      backgroundAttachment: isMobile ? "scroll" : "fixed",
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
      marginBottom: 30,
      color: COLORS.white,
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
      lineHeight: 1.2,
      fontWeight: 800,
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
      padding: isMobile ? "22px 17px" : "27px 30px",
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

    tripRoute: {
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      alignItems: isMobile ? "flex-start" : "center",
      justifyContent: "space-between",
      gap: 16,
      padding: isMobile ? "20px" : "24px 28px",
      background: "linear-gradient(110deg, #123B70, #19477f)",
      color: COLORS.white,
      borderRadius: 14,
      marginBottom: 23,
    },

    cityLabel: {
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: "1.3px",
      color: "#c9d9ee",
      marginBottom: 7,
    },

    cityName: {
      fontSize: isMobile ? 23 : 27,
      fontWeight: 800,
      letterSpacing: "-0.5px",
      overflowWrap: "anywhere",
    },

    routeArrow: {
      fontSize: 26,
      fontWeight: 700,
      color: "#c9d9ee",
      alignSelf: isMobile ? "flex-start" : "center",
    },

    detailsGrid: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(2, minmax(0, 1fr))",
      gap: 13,
    },

    detailItem: {
      padding: "15px 17px",
      backgroundColor: "#f7faff",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 11,
      minWidth: 0,
    },

    detailLabel: {
      display: "block",
      color: COLORS.muted,
      fontSize: 12,
      fontWeight: 600,
      marginBottom: 7,
    },

    detailValue: {
      display: "block",
      color: COLORS.dark,
      fontSize: 15,
      fontWeight: 700,
      overflowWrap: "anywhere",
    },

    formGrid: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(2, minmax(0, 1fr))",
      gap: 18,
    },

    field: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      minWidth: 0,
    },

    label: {
      color: "#243d60",
      fontSize: 13,
      fontWeight: 700,
    },

    input: {
      width: "100%",
      height: 48,
      padding: "0 14px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      backgroundColor: "#fbfcff",
      color: COLORS.dark,
      fontSize: 14,
      fontFamily: "inherit",
      outlineColor: COLORS.navy,
      boxSizing: "border-box",
    },

    tableWrap: {
      width: "100%",
      overflowX: "auto",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
    },

    table: {
      width: "100%",
      minWidth: 650,
      borderCollapse: "collapse",
      tableLayout: "fixed",
    },

    th: {
      padding: "16px 15px",
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      textAlign: "left",
      fontSize: 13,
      fontWeight: 700,
    },

    td: {
      padding: "15px 12px",
      borderBottom: `1px solid ${COLORS.border}`,
      verticalAlign: "middle",
    },

    seatBadge: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 43,
      minHeight: 34,
      padding: "0 8px",
      backgroundColor: "#eaf2fc",
      border: "1px solid #d4e4f7",
      borderRadius: 8,
      color: COLORS.navy,
      fontSize: 13,
      fontWeight: 800,
      boxSizing: "border-box",
    },

    actionRow: {
      display: "flex",
      flexDirection: isMobile ? "column-reverse" : "row",
      justifyContent: "flex-end",
      gap: 13,
      marginTop: 25,
    },

    submitButton: {
      minHeight: 48,
      padding: "0 28px",
      backgroundColor: COLORS.navy,
      border: `1px solid ${COLORS.navy}`,
      borderRadius: 10,
      color: COLORS.white,
      fontSize: 14,
      fontWeight: 700,
      fontFamily: "inherit",
      cursor: "pointer",
      boxShadow: "0 8px 18px rgba(18,59,112,0.18)",
    },

    backButton: {
      minHeight: 48,
      padding: "0 26px",
      backgroundColor: "#edf4fc",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      color: COLORS.navy,
      fontSize: 14,
      fontWeight: 700,
      fontFamily: "inherit",
      cursor: "pointer",
    },

    footer: {
      marginTop: 30,
      color: "#d5e2f2",
      textAlign: "center",
      fontSize: 12,
    },
  };

  const DetailItem = ({ label, value }) => (
    <div style={styles.detailItem}>
      <span style={styles.detailLabel}>{label}</span>
      <span style={styles.detailValue}>{value ?? ""}</span>
    </div>
  );

  return (
    <div style={styles.page}>
      {/* Header */}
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

        {!isMobile && (
          <span style={styles.headerTag}>
            Your journey, our priority
          </span>
        )}
      </header>

      {/* Background image and content */}
      <main style={styles.main}>
        <div style={styles.container}>
          {/* Page introduction */}
          <div style={styles.hero}>
            <div style={styles.eyebrow}>
              BLUBUS · PASSENGER INFORMATION
            </div>

            <h1 style={styles.heroTitle}>
              Complete Your Booking
            </h1>

            <p style={styles.heroText}>
              Review your trip and enter passenger details
              to continue your journey.
            </p>
          </div>

          {/* Trip details */}
          <section style={styles.card}>
            <div style={styles.sectionHeading}>
              <div style={styles.sectionNumber}>01</div>

              <div>
                <h2 style={styles.sectionTitle}>
                  Trip Details
                </h2>

                <p style={styles.sectionDescription}>
                  Review your selected bus journey
                </p>
              </div>
            </div>

            {/* Source and destination */}
            <div style={styles.tripRoute}>
              <div>
                <div style={styles.cityLabel}>
                  DEPARTURE FROM
                </div>

                <div style={styles.cityName}>
                  {trip.source_locn}
                </div>
              </div>

              <div style={styles.routeArrow}>
                {isMobile ? "↓" : "→"}
              </div>

              <div>
                <div style={styles.cityLabel}>
                  ARRIVAL AT
                </div>

                <div style={styles.cityName}>
                  {trip.dest_locn}
                </div>
              </div>
            </div>

            <div style={styles.detailsGrid}>
              <DetailItem
                label="Departure Date"
                value={fmtDate(trip.departure_time)}
              />

              <DetailItem
                label="Arrival Date"
                value={fmtDate(trip.arrival_time)}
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
                value={trip.price}
              />

              <DetailItem
                label="AC Coach"
                value={trip.ac_coach}
              />

              <DetailItem
                label="Vehicle"
                value={`${trip.vehicle_make ?? ""} - ${
                  trip.vehicle_model ?? ""
                }`}
              />
            </div>
          </section>

          {/* Boarding and dropping points */}
          <section style={styles.card}>
            <div style={styles.sectionHeading}>
              <div style={styles.sectionNumber}>02</div>

              <div>
                <h2 style={styles.sectionTitle}>
                  Boarding & Dropping Points
                </h2>

                <p style={styles.sectionDescription}>
                  Choose where you will board and leave the bus
                </p>
              </div>
            </div>

            <div style={styles.formGrid}>
              <label style={styles.field}>
                <span style={styles.label}>
                  Boarding Point
                </span>

                <select
                  name="boarding_point"
                  value={contact.boarding_point}
                  onChange={handleContactChange}
                  required
                  style={styles.input}
                >
                  <option value="">Select</option>

                  {boardingOptions.map((o) => (
                    <option
                      key={`${o.value}-${o.seq}`}
                      value={o.value}
                    >
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              <label style={styles.field}>
                <span style={styles.label}>
                  Dropping Point
                </span>

                <select
                  name="dropping_point"
                  value={contact.dropping_point}
                  onChange={handleContactChange}
                  required
                  style={styles.input}
                >
                  <option value="">Select</option>

                  {droppingOptions.map((o) => (
                    <option
                      key={`${o.value}-${o.seq}`}
                      value={o.value}
                    >
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Passenger details form */}
          <form onSubmit={submitBooking}>
            {/* Contact information */}
            <section style={styles.card}>
              <div style={styles.sectionHeading}>
                <div style={styles.sectionNumber}>03</div>

                <div>
                  <h2 style={styles.sectionTitle}>
                    Contact Information
                  </h2>

                  <p style={styles.sectionDescription}>
                    Provide your booking contact details
                  </p>
                </div>
              </div>

              <div style={styles.formGrid}>
                <label style={styles.field}>
                  <span style={styles.label}>
                    Mobile Number
                  </span>

                  <input
                    name="mobile"
                    value={contact.mobile}
                    onChange={handleContactChange}
                    placeholder="Enter mobile"
                    style={styles.input}
                  />
                </label>

                <label style={styles.field}>
                  <span style={styles.label}>
                    Email ID
                  </span>

                  <input
                    name="email"
                    value={contact.email}
                    onChange={handleContactChange}
                    placeholder="Enter email"
                    style={styles.input}
                  />
                </label>
              </div>
            </section>

            {/* Passenger table */}
            <section style={styles.card}>
              <div style={styles.sectionHeading}>
                <div style={styles.sectionNumber}>04</div>

                <div>
                  <h2 style={styles.sectionTitle}>
                    Enter Passenger Details
                  </h2>

                  <p style={styles.sectionDescription}>
                    Fill in the information for each selected seat
                  </p>
                </div>
              </div>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th
                        style={{
                          ...styles.th,
                          width: "13%",
                        }}
                      >
                        Seat No
                      </th>

                      <th
                        style={{
                          ...styles.th,
                          width: "37%",
                        }}
                      >
                        Full Name
                      </th>

                      <th
                        style={{
                          ...styles.th,
                          width: "20%",
                        }}
                      >
                        Age
                      </th>

                      <th
                        style={{
                          ...styles.th,
                          width: "30%",
                        }}
                      >
                        Gender
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {passengers.map((p, idx) => (
                      <tr
                        key={p.seatNo}
                        style={{
                          backgroundColor:
                            idx % 2 === 0
                              ? "#ffffff"
                              : "#f8fbff",
                        }}
                      >
                        <td style={styles.td}>
                          <span style={styles.seatBadge}>
                            {p.seatNo}
                          </span>
                        </td>

                        <td style={styles.td}>
                          <input
                            value={p.fullName}
                            onChange={(e) =>
                              handlePassengerChange(
                                idx,
                                "fullName",
                                e.target.value
                              )
                            }
                            placeholder="Full Name"
                            style={styles.input}
                          />
                        </td>

                        <td style={styles.td}>
                          <input
                            type="number"
                            min="1"
                            value={p.age}
                            onChange={(e) =>
                              handlePassengerChange(
                                idx,
                                "age",
                                e.target.value
                              )
                            }
                            placeholder="Age"
                            style={styles.input}
                          />
                        </td>

                        <td style={styles.td}>
                          <select
                            value={p.gender}
                            onChange={(e) =>
                              handlePassengerChange(
                                idx,
                                "gender",
                                e.target.value
                              )
                            }
                            style={styles.input}
                          >
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Existing submit/back interactions */}
              <div style={styles.actionRow}>
                <button
                  type="button"
                  style={styles.backButton}
                  onClick={() => navigate(-1)}
                >
                  Back
                </button>

                <button
                  type="submit"
                  style={styles.submitButton}
                >
                  Continue to Review →
                </button>
              </div>
            </section>
          </form>

          <div style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}

export default PassengerDetailsPage;
