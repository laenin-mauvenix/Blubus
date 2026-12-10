
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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

export default function UsersPage() {
  const navigate = useNavigate();

  // Existing state - unchanged
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [firstNameSearch, setFirstNameSearch] = useState("");
  const [mobileSearch, setMobileSearch] = useState("");
  const [emailSearch, setEmailSearch] = useState("");

  // Existing API - unchanged
  const loadUsers = async () => {
    try {
      setLoading(true);

      const response = await api.get("/listUsers");

      setUsers(response.data);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Existing search functionality - unchanged
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const firstNameMatch = (
        user.first_name || ""
      )
        .toLowerCase()
        .includes(firstNameSearch.toLowerCase());

      const mobileMatch = String(
        user.mobile || ""
      ).includes(mobileSearch);

      const emailMatch = (user.email || "")
        .toLowerCase()
        .includes(emailSearch.toLowerCase());

      return (
        firstNameMatch &&
        mobileMatch &&
        emailMatch
      );
    });
  }, [
    users,
    firstNameSearch,
    mobileSearch,
    emailSearch,
  ]);

  // Existing Delete API - unchanged
  const handleDelete = async (user) => {
    const ok = window.confirm(
      `Delete ${user.first_name} ${user.last_name}?`
    );

    if (!ok) return;

    try {
      setDeleting(true);

      const response = await api.delete(
        `/deleteUser/${user.user_id}`
      );

      alert(response.data.message);

      setSelectedUser("");

      loadUsers();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to delete user"
      );
    } finally {
      setDeleting(false);
    }
  };

  // UI styles only
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      padding: "0px 24px 80px",
      backgroundImage: `
        linear-gradient(
          110deg,
          rgba(11,37,71,0.96) 0%,
          rgba(18,54,101,0.91) 55%,
          rgba(17,46,80,0.85) 100%
        ),
        url(${LoginBackground2})
      `,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
      backgroundRepeat: "no-repeat",
      boxSizing: "border-box",
      fontFamily: "'Segoe UI', Arial, sans-serif",
      overflowX: "hidden",
    },

    container: {
      width: "100%",
      maxWidth: 1500,
      margin: "0 auto",
    },

    hero: {
      textAlign: "center",
      marginBottom: 30,
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      color: "#c9ddf4",
      marginBottom: 12,
    },

    heading: {
      color: COLORS.white,
      fontSize: 42,
      fontWeight: 800,
      margin: "0 0 12px",
      letterSpacing: "-1px",
    },

    subtitle: {
      color: "#e2eaf5",
      fontSize: 15,
      margin: 0,
      lineHeight: 1.7,
    },

    searchCard: {
      background: COLORS.white,
      borderRadius: 16,
      padding: "26px 30px",
      marginBottom: 24,
      boxShadow: "0 12px 32px rgba(0,0,0,0.13)",
      border: `1px solid ${COLORS.border}`,
    },

    searchHeading: {
      color: COLORS.navy,
      fontSize: 18,
      fontWeight: 800,
      margin: "0 0 7px",
    },

    searchSubtitle: {
      color: COLORS.muted,
      fontSize: 13,
      margin: "0 0 22px",
    },

    searchGrid: {
      display: "grid",
      gridTemplateColumns:
        "repeat(3, minmax(0, 1fr))",
      gap: 20,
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
      height: 48,
      padding: "0 15px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      fontSize: 14,
      background: COLORS.white,
      color: COLORS.dark,
      outline: "none",
      boxSizing: "border-box",
    },

    card: {
      background: COLORS.white,
      borderRadius: 16,
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 14px 36px rgba(0,0,0,0.14)",
      overflow: "hidden",
    },

    cardHeader: {
      padding: "24px 28px",
      background:
        "linear-gradient(110deg, #123665, #19477f)",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 12,
    },

    cardTitle: {
      color: COLORS.white,
      fontSize: 20,
      fontWeight: 800,
      margin: "0 0 6px",
    },

    cardSubtitle: {
      color: "#dce9f8",
      fontSize: 13,
      margin: 0,
    },

    count: {
      color: COLORS.white,
      background: "rgba(255,255,255,0.16)",
      border: "1px solid rgba(255,255,255,0.25)",
      borderRadius: 9,
      padding: "9px 15px",
      fontSize: 13,
      fontWeight: 700,
    },

    tableWrap: {
      overflowX: "auto",
      width: "100%",
    },

    table: {
      width: "100%",
      minWidth: 1100,
      borderCollapse: "collapse",
      fontSize: 14,
    },

    th: {
      background: "#edf4fc",
      color: COLORS.navy,
      padding: "17px 15px",
      borderBottom: `1px solid ${COLORS.border}`,
      textAlign: "center",
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "0.3px",
      whiteSpace: "nowrap",
    },

    td: {
      padding: "17px 15px",
      borderBottom: `1px solid ${COLORS.border}`,
      textAlign: "center",
      color: COLORS.dark,
      verticalAlign: "middle",
    },

    link: {
      color: COLORS.navy,
      textDecoration: "underline",
      textUnderlineOffset: 3,
      fontWeight: 800,
    },

    role: {
      display: "inline-block",
      padding: "6px 12px",
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 700,
    },

    deleteBtn: {
      border: "none",
      padding: "9px 17px",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 700,
      color: COLORS.white,
    },

    empty: {
      padding: "55px 20px",
      textAlign: "center",
      color: COLORS.muted,
      fontSize: 14,
    },

    footer: {
      color: "#dbe8f7",
      textAlign: "center",
      fontSize: 12,
      marginTop: 30,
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
	    margin: "0px -24px 20px",
      width: "calc(100% + 48px)",
      boxSizing: "border-box",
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

  return (
    <div
      className="um-page"
      style={styles.page}
    >
      <style>{`
        .um-page * {
          box-sizing: border-box;
        }

        .um-input:focus {
          border-color: #123665 !important;
          box-shadow:
            0 0 0 3px rgba(18,54,101,0.10);
        }

        .um-table tbody tr {
          transition: background 0.2s ease;
        }

        .um-table tbody tr:hover {
          background: #f1f6fd !important;
        }

        .um-delete-btn:hover:not(:disabled) {
          background: #b91c1c !important;
        }

        @media (max-width: 800px) {
          .um-search-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 600px) {
          .um-page {
            padding: 30px 14px 55px !important;
            background-attachment: scroll !important;
          }

          .um-hero-heading {
            font-size: 30px !important;
          }

          .um-search-card {
            padding: 22px 18px !important;
          }

          .um-card-header {
            padding: 22px 18px !important;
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
        {/* Page heading */}
        <div style={styles.hero}>
          <div style={styles.eyebrow}>
            BLUBUS · ADMINISTRATION
          </div>

          <h1
            className="um-hero-heading"
            style={styles.heading}
          >
            User Management
          </h1>

          <p style={styles.subtitle}>
            Search, view, and manage registered
            BluBus users.
          </p>
        </div>

        {/* Existing search filters */}
        <div
          className="um-search-card"
          style={styles.searchCard}
        >
          <h2 style={styles.searchHeading}>
            Search Users
          </h2>

          <p style={styles.searchSubtitle}>
            Find users by their first name,
            mobile number, or email address.
          </p>

          <div
            className="um-search-grid"
            style={styles.searchGrid}
          >
            <div style={styles.field}>
              <label style={styles.label}>
                First Name
              </label>

              <input
                className="um-input"
                style={styles.input}
                placeholder="Search First Name"
                value={firstNameSearch}
                onChange={(e) =>
                  setFirstNameSearch(e.target.value)
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Mobile Number
              </label>

              <input
                className="um-input"
                style={styles.input}
                placeholder="Search Mobile"
                value={mobileSearch}
                onChange={(e) =>
                  setMobileSearch(e.target.value)
                }
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>
                Email Address
              </label>

              <input
                className="um-input"
                style={styles.input}
                placeholder="Search Email"
                value={emailSearch}
                onChange={(e) =>
                  setEmailSearch(e.target.value)
                }
              />
            </div>
          </div>
        </div>

        {/* Users table */}
        <div style={styles.card}>
          <div
            className="um-card-header"
            style={styles.cardHeader}
          >
            <div>
              <h2 style={styles.cardTitle}>
                Registered Users
              </h2>

              <p style={styles.cardSubtitle}>
                Select a user to enable
                the Delete action.
              </p>
            </div>

            <div style={styles.count}>
              {filteredUsers.length} Users
            </div>
          </div>

          <div style={styles.tableWrap}>
            {loading ? (
              <div style={styles.empty}>
                Loading Users...
              </div>
            ) : (
              <table
                className="um-table"
                style={styles.table}
              >
                <thead>
                  <tr>
                    <th style={styles.th}>
                      Select
                    </th>

                    <th style={styles.th}>
                      User Number
                    </th>

                    <th style={styles.th}>
                      First Name
                    </th>

                    <th style={styles.th}>
                      Last Name
                    </th>

                    <th style={styles.th}>
                      Mobile
                    </th>

                    <th style={styles.th}>
                      Email
                    </th>

                    <th style={styles.th}>
                      Role
                    </th>

                    <th style={styles.th}>
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan="8"
                        style={styles.empty}
                      >
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(
                      (user, index) => (
                        <tr
                          key={user.user_number}
                          style={{
                            background:
                              index % 2 === 0
                                ? "#ffffff"
                                : "#fbfdff",
                          }}
                        >
                          {/* Existing radio selection */}
                          <td style={styles.td}>
                            <input
                              type="radio"
                              name="selectedUser"
                              checked={
                                selectedUser ===
                                user.user_id
                              }
                              onChange={() =>
                                setSelectedUser(
                                  user.user_id
                                )
                              }
                              style={{
                                width: 17,
                                height: 17,
                                accentColor:
                                  COLORS.navy,
                                cursor: "pointer",
                              }}
                            />
                          </td>

                          {/* Existing details navigation */}
                          <td style={styles.td}>
                            <Link
                              to={`/user-details/${user.id}`}
                              style={styles.link}
                            >
                              {user.id}
                            </Link>
                          </td>

                          <td style={styles.td}>
                            {user.first_name}
                          </td>

                          <td style={styles.td}>
                            {user.last_name}
                          </td>

                          <td style={styles.td}>
                            {user.mobile}
                          </td>

                          <td style={styles.td}>
                            {user.email}
                          </td>

                          <td style={styles.td}>
                            <span
                              style={{
                                ...styles.role,
                                backgroundColor:
                                  user.user_role ===
                                  "Agent"
                                    ? "#e8f0ff"
                                    : "#edf7f1",
                                color:
                                  user.user_role ===
                                  "Agent"
                                    ? COLORS.navy
                                    : "#24754b",
                              }}
                            >
                              {user.user_role}
                            </span>
                          </td>

                          {/* Existing Delete action */}
                          <td style={styles.td}>
                            <button
                              className="um-delete-btn"
                              style={{
                                ...styles.deleteBtn,
                                backgroundColor:
                                  selectedUser ===
                                  user.user_id
                                    ? "#dc3545"
                                    : "#bdbdbd",
                                cursor:
                                  selectedUser ===
                                  user.user_id &&
                                  !deleting
                                    ? "pointer"
                                    : "not-allowed",
                              }}
                              disabled={
                                selectedUser !==
                                  user.user_id ||
                                deleting
                              }
                              onClick={() =>
                                handleDelete(user)
                              }
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={styles.footer}>
          © BluBus · Travel made simple
        </div>
      </div>
    </div>
  );
}
