// src/components/NavBar.js
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function NavBar({ user }) {
  const navigate = useNavigate();

  const handleSignOut = () => {
    try {
      sessionStorage.clear();
      localStorage.clear();

      // clear non-HTTPOnly cookies created by your frontend (if any)
      document.cookie.split(";").forEach((c) => {
        const [name] = c.split("=");
        if (name) {
          document.cookie = `${name.trim()}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
      });
    } finally {
      navigate("/", { replace: true });
    }
  };

  // --- FIXED LAYOUT + SCROLLBARS (no responsive shrinking) ---
  const styles = {
    // Outer shell allows horizontal & vertical scroll when viewport is narrower/shorter than the fixed canvas
    shell: {
      width: "100%",
      background: "#333",
      overflowX: "auto",
      overflowY: "auto",
      touchAction: "pan-x pan-y",
	  
	  position: "sticky",
	  top: 0,
	  zIndex: 1000,
    },
    // Fixed-width canvas to keep pixel-perfect layout consistent with pages using the same width
    canvas: {
      width: 1200, // keep this aligned with your page's fixed width (e.g., ViewProfilePage: 1200px)
      margin: "0 auto",
    },
    topBar: {
      display: "grid",
      gridTemplateColumns: "1fr auto",
      alignItems: "center",
      padding: "10px 16px",
      color: "#fff",
    },
    greeting: {
      fontWeight: 600,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
    },
    signOutBtn: {
      padding: "8px 12px",
      background: "#333",
      color: "#fff",
      border: "none",
      borderRadius: 6,
      cursor: "pointer",
      whiteSpace: "nowrap",
    },
    // Inline-flex row with no wrapping to force horizontal scroll instead of reflow
    navRow: {
      display: "inline-flex",
      flexWrap: "nowrap",
      gap: 8,
      padding: "8px 16px",
      whiteSpace: "nowrap",
      minWidth: "max-content",
    },
  };

  const linkStyle = ({ isActive }) => ({
    color: "white",
    textDecoration: "none",
    padding: "10px 14px",
    borderRadius: 6,
    background: isActive ? "#d63b3d" : "transparent",
  });

  return (
    <div style={styles.shell}>
      <div style={styles.canvas}>
        {/* === Top greeting bar === */}
        <div style={styles.topBar}>
          <div style={styles.greeting}>
            Hello {user?.first_name} {user?.last_name}! &nbsp; Welcome to BluBus
          </div>
          <button onClick={handleSignOut} style={styles.signOutBtn}>
            Sign Out
          </button>
        </div>

        {/* === Navigation links === */}
        <div style={styles.navRow}>
          <NavLink to="/book-ticket" style={linkStyle}>
            Home
          </NavLink>
          <NavLink to="/booking-history" style={linkStyle}>
            My Bookings
          </NavLink>
          <NavLink to="/profile" style={linkStyle}>
            My Profile
          </NavLink>
          <NavLink to="/change-password" style={linkStyle}>
            Change Password
          </NavLink>
		  <NavLink to="/e-commerce" style={linkStyle}>
            Shop 
          </NavLink>

          {user?.user_role === "Agent" && (
            <>
              <NavLink to="/add-user" style={linkStyle}> 
                Add User
              </NavLink>
              <NavLink to="/add-trip" style={linkStyle}>
                Add Trip
              </NavLink>
			  <NavLink to="/users" style={linkStyle}>
                Users
              </NavLink>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
