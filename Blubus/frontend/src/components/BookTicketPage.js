
import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import SeatLayout from "./SeatLayout";

const COLORS = {
  navy: "#123665",
  dark: "#0b2547",
  blue: "#19477f",
  pale: "#f3f7fc",
  border: "#dce6f2",
  muted: "#687d98",
};

const parseAsISTWallClock = (value) => {
  if (!value) return null;

  let s = String(value);

  if (s.endsWith("Z")) {
    s = s.replace("Z", "");
  }

  s = s.replace(" ", "T");

  if (!/[+-]\d{2}:\d{2}$/.test(s)) {
    s += "+05:30";
  }

  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

const formatISTDate = (value) => {
  const d = parseAsISTWallClock(value);
  if (!d) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(d);
};

const formatISTTime = (value) => {
  const d = parseAsISTWallClock(value);
  if (!d) return "";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
};

function BookTicketPage() {
  const [cities, setCities] = useState([]);

  const [formData, setFormData] = useState({
    source: "",
    destination: "",
    travelDate: "",
  });

  const [trips, setTrips] = useState([]);
  const [selectedTripIndex, setSelectedTripIndex] = useState(null);
  const [showLayout, setShowLayout] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);

  const navigate = useNavigate();

  const [sourceQuery, setSourceQuery] = useState("");
  const [destinationQuery, setDestinationQuery] = useState("");

  const [showSourceDropdown, setShowSourceDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] =
    useState(false);

  // Existing API call - unchanged
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await api.get("/fetchTrips/cities");
        setCities(response.data);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    };

    fetchCities();
  }, []);

  useEffect(() => {
    if (formData.source && sourceQuery !== formData.source) {
      setSourceQuery(formData.source);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.source]);

  useEffect(() => {
    if (
      formData.destination &&
      destinationQuery !== formData.destination
    ) {
      setDestinationQuery(formData.destination);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.destination]);

  const handleChange = (e) =>
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

  // Existing search API call - unchanged
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post(
        "/fetchTrips/search",
        formData
      );

      setTrips(response.data);
      setSelectedTripIndex(null);
      setShowLayout(false);
      setSelectedSeats([]);
    } catch (error) {
      console.error("Error searching trips:", error);
    }
  };

  // Existing booking navigation - unchanged
  const handleProceed = (tripId, seats) => {
    const trip = trips.find((t) => t.trip_id === tripId);

    if (!trip) return;

    if (!seats || seats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    const user = JSON.parse(
      sessionStorage.getItem("user") || "null"
    );

    navigate("/passenger-details", {
      state: {
        trip,
        selectedSeats: seats,
        user,
      },
    });
  };

  const filteredSourceCities = cities.filter((c) =>
    (c.city_name || "")
      .toLowerCase()
      .startsWith((sourceQuery || "").toLowerCase())
  );

  const filteredDestinationCities = cities.filter((c) =>
    (c.city_name || "")
      .toLowerCase()
      .startsWith((destinationQuery || "").toLowerCase())
  );

  const styles = {
    page: {
      minHeight: "100vh",
      background: COLORS.pale,
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: COLORS.dark,
      overflowX: "auto",
      touchAction: "auto",
    },

    header: {
      background: "#ffffff",
      borderBottom: `1px solid ${COLORS.border}`,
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
      padding: "62px 24px 115px",
      textAlign: "center",
      color: "#ffffff",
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
      fontSize: "clamp(30px, 4vw, 46px)",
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
      maxWidth: 1370,
      margin: "-65px auto 0",
      padding: "0 24px 65px",
      position: "relative",
    },

    searchCard: {
      background: "#ffffff",
      borderRadius: 20,
      padding: "32px",
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 18px 55px rgba(14, 39, 73, 0.13)",
    },

    sectionTitle: {
      fontSize: 23,
      fontWeight: 800,
      color: COLORS.dark,
      margin: "0 0 7px",
    },

    sectionText: {
      fontSize: 14,
      color: COLORS.muted,
      margin: "0 0 28px",
    },

    form: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "flex-end",
      gap: 16,
    },

    field: {
      flex: "1 1 220px",
      minWidth: 190,
      position: "relative",
    },

    label: {
      display: "block",
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 10,
      color: COLORS.dark,
    },

    input: {
      width: "100%",
      height: 52,
      boxSizing: "border-box",
      borderRadius: 10,
      border: `1px solid ${COLORS.border}`,
      background: "#f9fbfe",
      color: COLORS.dark,
      padding: "0 15px",
      fontSize: 15,
      outlineColor: COLORS.blue,
      fontFamily: "inherit",
    },

    button: {
      height: 52,
      padding: "0 32px",
      borderRadius: 10,
      border: "none",
      background: COLORS.blue,
      color: "#ffffff",
      fontWeight: 700,
      fontSize: 15,
      cursor: "pointer",
      boxShadow: "0 8px 20px rgba(25, 71, 127, 0.16)",
    },

    dropdown: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      marginTop: 5,
      background: "#ffffff",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      maxHeight: 220,
      overflowY: "auto",
      zIndex: 999,
      boxShadow: "0 12px 28px rgba(10, 35, 70, 0.14)",
    },

    dropdownItem: {
      padding: "12px 15px",
      cursor: "pointer",
      borderBottom: "1px solid #edf1f7",
      fontSize: 14,
    },

    resultsHeading: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      flexWrap: "wrap",
      margin: "36px 0 18px",
    },

    resultsCard: {
      background: "#ffffff",
      borderRadius: 16,
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 8px 30px rgba(20, 50, 85, 0.05)",
      overflowX: "auto",
    },

    table: {
      width: "100%",
      minWidth: 1190,
      borderCollapse: "collapse",
      textAlign: "left",
    },

    th: {
      background: COLORS.navy,
      color: "#ffffff",
      padding: "18px 15px",
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: "nowrap",
    },

    td: {
      padding: "19px 15px",
      fontSize: 14,
      borderBottom: "1px solid #e8eef6",
      whiteSpace: "nowrap",
      color: COLORS.dark,
    },

    details: {
      padding: 24,
      background: "#f4f8fd",
      borderBottom: `1px solid ${COLORS.border}`,
    },

    detailsGrid: {
      display: "flex",
      flexWrap: "wrap",
      gap: 24,
      alignItems: "center",
      justifyContent: "space-between",
    },

    detailText: {
      fontSize: 13,
      color: COLORS.muted,
      lineHeight: 1.8,
    },

    emptyCard: {
      background: "#ffffff",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 16,
      padding: "52px 20px",
      textAlign: "center",
      marginTop: 30,
    },
  };

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.brand}>BluBus</div>
        <div style={styles.tagline}>
          Your journey, our priority
        </div>
      </header>

      {/* HERO */}
      <section style={styles.hero}>
        <div style={styles.eyebrow}>
          WELCOME TO BLUBUS
        </div>

        <h1 style={styles.heroTitle}>
          Your next journey starts here.
        </h1>

        <p style={styles.heroText}>
          Find your route, choose your bus, and book your
          tickets with confidence.
        </p>
      </section>

      <main style={styles.container}>
        {/* SEARCH PANEL */}
        <div style={styles.searchCard}>
          <h2 style={styles.sectionTitle}>
            Find your bus
          </h2>

          <p style={styles.sectionText}>
            Enter your journey details to explore
            available buses.
          </p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* SOURCE */}
            <div style={styles.field}>
              <label style={styles.label}>
                From
              </label>

              <input
                name="source"
                value={sourceQuery}
                onChange={(e) => {
                  const v = e.target.value;
                  setSourceQuery(v);
                  setFormData({
                    ...formData,
                    source: v,
                  });
                  setShowSourceDropdown(true);
                }}
                onFocus={() =>
                  setShowSourceDropdown(true)
                }
                onBlur={() => {
                  setTimeout(
                    () => setShowSourceDropdown(false),
                    120
                  );
                }}
                required
                placeholder="Select departure city"
                style={styles.input}
              />

              {showSourceDropdown && sourceQuery && (
                <div style={styles.dropdown}>
                  {filteredSourceCities.length === 0 ? (
                    <div style={styles.dropdownItem}>
                      No matches
                    </div>
                  ) : (
                    filteredSourceCities.map((c, idx) => (
                      <div
                        key={idx}
                        onMouseDown={(e) => {
                          e.preventDefault();
                        }}
                        onClick={() => {
                          setSourceQuery(c.city_name);
                          setFormData({
                            ...formData,
                            source: c.city_name,
                          });
                          setShowSourceDropdown(false);
                        }}
                        style={styles.dropdownItem}
                      >
                        {c.city_name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* DESTINATION */}
            <div style={styles.field}>
              <label style={styles.label}>
                To
              </label>

              <input
                name="destination"
                value={destinationQuery}
                onChange={(e) => {
                  const v = e.target.value;
                  setDestinationQuery(v);
                  setFormData({
                    ...formData,
                    destination: v,
                  });
                  setShowDestinationDropdown(true);
                }}
                onFocus={() =>
                  setShowDestinationDropdown(true)
                }
                onBlur={() => {
                  setTimeout(
                    () => setShowDestinationDropdown(false),
                    120
                  );
                }}
                required
                placeholder="Select destination city"
                style={styles.input}
              />

              {showDestinationDropdown &&
                destinationQuery && (
                  <div style={styles.dropdown}>
                    {filteredDestinationCities.length ===
                    0 ? (
                      <div style={styles.dropdownItem}>
                        No matches
                      </div>
                    ) : (
                      filteredDestinationCities.map(
                        (c, idx) => (
                          <div
                            key={idx}
                            onMouseDown={(e) => {
                              e.preventDefault();
                            }}
                            onClick={() => {
                              setDestinationQuery(
                                c.city_name
                              );
                              setFormData({
                                ...formData,
                                destination: c.city_name,
                              });
                              setShowDestinationDropdown(
                                false
                              );
                            }}
                            style={styles.dropdownItem}
                          >
                            {c.city_name}
                          </div>
                        )
                      )
                    )}
                  </div>
                )}
            </div>

            {/* DATE */}
            <div style={styles.field}>
              <label style={styles.label}>
                Date of journey
              </label>

              <input
                type="date"
                name="travelDate"
                value={formData.travelDate}
                onChange={handleChange}
                required
                min={
                  new Date()
                    .toISOString()
                    .split("T")[0]
                }
                style={styles.input}
              />
            </div>

            {/* SEARCH BUTTON */}
            <button
              type="submit"
              style={styles.button}
            >
              Search Buses
            </button>
          </form>
        </div>

        {/* RESULTS */}
        <div style={styles.resultsHeading}>
          <div>
            <h2
              style={{
                ...styles.sectionTitle,
                marginBottom: 4,
              }}
            >
              Available buses
            </h2>

            <div
              style={{
                color: COLORS.muted,
                fontSize: 14,
              }}
            >
              Explore available services for your journey
            </div>
          </div>

          {trips.length > 0 && (
            <div
              style={{
                background: "#e6effa",
                color: COLORS.navy,
                borderRadius: 30,
                padding: "10px 18px",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {trips.length} services found
            </div>
          )}
        </div>

        {/* EMPTY STATE */}
        {trips.length === 0 && (
          <div style={styles.emptyCard}>
            <div
              style={{
                fontSize: 40,
                marginBottom: 14,
              }}
            >
              🚌
            </div>

            <h3
              style={{
                fontSize: 21,
                margin: "0 0 10px",
                color: COLORS.navy,
              }}
            >
              No trips found
            </h3>

            <p
              style={{
                margin: 0,
                color: COLORS.muted,
                fontSize: 15,
              }}
            >
              No trips found for the selected criteria.
            </p>
          </div>
        )}

        {/* TRIPS TABLE */}
        {trips.length > 0 && (
          <div style={styles.resultsCard}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Select</th>
                  <th style={styles.th}>Service No</th>
                  <th style={styles.th}>Service Type</th>
                  <th style={styles.th}>AC Coach</th>
                  <th style={styles.th}>Departure Date</th>
                  <th style={styles.th}>Departure Time</th>
                  <th style={styles.th}>Total Seats</th>
                  <th style={styles.th}>Available Seats</th>
                  <th style={styles.th}>Price</th>
                </tr>
              </thead>

              <tbody>
                {trips.map((trip, index) => (
                  <React.Fragment key={trip.trip_id}>
                    <tr
                      style={{
                        background:
                          selectedTripIndex === index
                            ? "#eef5fd"
                            : "#ffffff",
                      }}
                    >
                      <td style={styles.td}>
                        <input
                          type="radio"
                          name="tripSelect"
                          onChange={() => {
                            setSelectedTripIndex(index);
                            setShowLayout(false);
                            setSelectedSeats([]);
                          }}
                          style={{
                            width: 18,
                            height: 18,
                            accentColor: COLORS.blue,
                            cursor: "pointer",
                          }}
                        />
                      </td>

                      <td
                        style={{
                          ...styles.td,
                          fontWeight: 700,
                          color: COLORS.navy,
                        }}
                      >
                        {trip.service_no}
                      </td>

                      <td style={styles.td}>
                        {trip.service_type}
                      </td>

                      <td style={styles.td}>
                        {trip.ac_coach}
                      </td>

                      <td style={styles.td}>
                        {formatISTDate(
                          trip.departure_time
                        )}
                      </td>

                      <td
                        style={{
                          ...styles.td,
                          fontWeight: 700,
                        }}
                      >
                        {formatISTTime(
                          trip.departure_time
                        )}
                      </td>

                      <td style={styles.td}>
                        {trip.total_seats}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={{
                            background: "#eaf7ef",
                            color: "#227348",
                            padding: "7px 11px",
                            borderRadius: 7,
                            fontWeight: 700,
                          }}
                        >
                          {trip.available_seats}
                        </span>
                      </td>

                      <td
                        style={{
                          ...styles.td,
                          fontWeight: 800,
                          color: COLORS.navy,
                        }}
                      >
                        {trip.price}
                      </td>
                    </tr>

                    {selectedTripIndex === index && (
                      <>
                        {/* TRIP DETAILS */}
                        <tr>
                          <td
                            colSpan={9}
                            style={{ padding: 0 }}
                          >
                            <div style={styles.details}>
                              <div
                                style={styles.detailsGrid}
                              >
                                <div>
                                  <div
                                    style={{
                                      fontWeight: 800,
                                      fontSize: 17,
                                      marginBottom: 12,
                                    }}
                                  >
                                    Bus information
                                  </div>

                                  <div
                                    style={{
                                      display: "flex",
                                      flexWrap: "wrap",
                                      gap: "12px 30px",
                                    }}
                                  >
                                    <span
                                      style={
                                        styles.detailText
                                      }
                                    >
                                      <strong>
                                        Registration Number:
                                      </strong>{" "}
                                      {trip.reg_number}
                                    </span>

                                    <span
                                      style={
                                        styles.detailText
                                      }
                                    >
                                      <strong>
                                        Vehicle Make:
                                      </strong>{" "}
                                      {trip.vehicle_make}
                                    </span>

                                    <span
                                      style={
                                        styles.detailText
                                      }
                                    >
                                      <strong>
                                        Vehicle Model:
                                      </strong>{" "}
                                      {trip.vehicle_model}
                                    </span>

                                    <span
                                      style={
                                        styles.detailText
                                      }
                                    >
                                      <strong>
                                        Arrival Date:
                                      </strong>{" "}
                                      {formatISTDate(
                                        trip.arrival_time
                                      )}
                                    </span>

                                    <span
                                      style={
                                        styles.detailText
                                      }
                                    >
                                      <strong>
                                        Arrival Time:
                                      </strong>{" "}
                                      {formatISTTime(
                                        trip.arrival_time
                                      )}
                                    </span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  style={styles.button}
                                  onClick={() =>
                                    setShowLayout(
                                      (v) => !v
                                    )
                                  }
                                >
                                  {showLayout
                                    ? "Hide Layout"
                                    : "Show Layout"}
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>

                        {/* SEAT LAYOUT */}
                        {showLayout && (
                          <tr>
                            <td
                              colSpan={9}
                              style={{
                                padding: 28,
                                background: "#ffffff",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 20,
                                  fontWeight: 800,
                                  color: COLORS.navy,
                                  marginBottom: 8,
                                }}
                              >
                                Select your seats
                              </div>

                              <p
                                style={{
                                  color: COLORS.muted,
                                  fontSize: 14,
                                  marginBottom: 24,
                                }}
                              >
                                Choose your preferred
                                available seats to
                                continue booking.
                              </p>

                              <SeatLayout
                                tripId={trip.trip_id}
                                onSeatSelect={(seats) =>
                                  setSelectedSeats(seats)
                                }
                              />

                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "center",
                                  marginTop: 28,
                                }}
                              >
                                <button
                                  type="button"
                                  style={styles.button}
                                  onClick={() =>
                                    handleProceed(
                                      trip.trip_id,
                                      selectedSeats
                                    )
                                  }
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
      </main>
    </div>
  );
}

export default BookTicketPage;
