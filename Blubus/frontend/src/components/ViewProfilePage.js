
import React, { useEffect, useMemo, useState } from "react";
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

export default function UserDetailsPage() {
  const defaultAvatar = "/images/default-avatar.png";

  const location = useLocation();
  const navigate = useNavigate();

  // Existing user session handling - unchanged
  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user"));

  const [loading, setLoading] = useState(true);

  // Existing photo version handling - unchanged
  const versionKey = useMemo(
    () =>
      user?.last_updated_dttm
        ? String(user.last_updated_dttm)
        : "",
    [user?.last_updated_dttm]
  );

  // Existing profile photo URL handling - unchanged
  const resolvedPhotoUrl = useMemo(() => {
    const url = user?.photo_url;

    if (!url) return null;

    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    const backendUrl = api.defaults.baseURL.replace(
      /\/api\/?$/,
      ""
    );

    return `${backendUrl}${url}`;
  }, [user?.photo_url]);

  const srcWithBuster = useMemo(
    () => resolvedPhotoUrl || defaultAvatar,
    [resolvedPhotoUrl]
  );

  const [imgSrc, setImgSrc] = useState(defaultAvatar);

  useEffect(() => {
    setLoading(false);
    setImgSrc(srcWithBuster);
  }, [srcWithBuster]);

  if (loading) {
    return (
      <h2 style={{ textAlign: "center" }}>
        Loading...
      </h2>
    );
  }

  // Existing date formatting - unchanged
  const formatDob = (raw) => {
    if (!raw) return "";

    const d = new Date(raw);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();

    return `${dd}/${mm}/${yyyy}`;
  };

  console.log("Photo URL:", user?.photo_url);
  console.log("Resolved URL:", resolvedPhotoUrl);
  console.log("Image Source:", imgSrc);
  console.log("Base URL:", api.defaults.baseURL);

  // UI styles only
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      backgroundColor: COLORS.pale,
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: COLORS.dark,
      boxSizing: "border-box",
      overflowX: "auto",
      overflowY: "auto",
      touchAction: "auto",
    },

    header: {
      backgroundColor: COLORS.white,
      height: 76,
      padding: "0 7%",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      boxShadow: "0 2px 14px rgba(15,23,42,0.06)",
      boxSizing: "border-box",
    },

    brand: {
      fontSize: 30,
      fontWeight: 800,
      letterSpacing: "-1px",
      color: COLORS.navy,
    },

    headerTag: {
      color: COLORS.muted,
      fontSize: 13,
      fontWeight: 500,
    },

    main: {
      minHeight: "calc(100vh - 76px)",
      padding: "50px 24px 80px",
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
      boxSizing: "border-box",
    },

    container: {
      maxWidth: 1180,
      width: "100%",
      margin: "0 auto",
    },

    hero: {
      color: COLORS.white,
      marginBottom: 30,
    },

    eyebrow: {
      color: "#c9ddf4",
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      marginBottom: 10,
    },

    heroTitle: {
      fontSize: 40,
      fontWeight: 800,
      margin: "0 0 10px",
      letterSpacing: "-0.8px",
      color: COLORS.white,
    },

    heroText: {
      color: "#e2eaf5",
      fontSize: 15,
      lineHeight: 1.7,
      margin: 0,
    },

    headerCard: {
      backgroundColor: COLORS.white,
      borderRadius: 18,
      padding: "26px 30px",
      display: "flex",
      alignItems: "center",
      gap: 22,
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 12px 30px rgba(0,0,0,0.14)",
      marginBottom: 20,
    },

    avatar: {
      width: 92,
      height: 92,
      borderRadius: "50%",
      objectFit: "cover",
      border: "4px solid #e8f1fc",
      backgroundColor: COLORS.white,
      flexShrink: 0,
    },

    nameBlock: {
      flex: 1,
      minWidth: 0,
    },

    name: {
      fontSize: 25,
      fontWeight: 800,
      color: COLORS.navy,
      lineHeight: 1.3,
      marginBottom: 7,
    },

    sub: {
      color: COLORS.muted,
      fontSize: 14,
      lineHeight: 1.6,
      overflowWrap: "anywhere",
    },

    editBtn: {
      padding: "13px 24px",
      borderRadius: 10,
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 14,
      boxShadow: "0 7px 16px rgba(18,54,101,0.18)",
      whiteSpace: "nowrap",
    },

    sectionRow: {
      display: "grid",
      gridTemplateColumns: "310px minmax(0, 1fr)",
      gap: 20,
      alignItems: "stretch",
    },

    sideCard: {
      backgroundColor: COLORS.white,
      borderRadius: 18,
      padding: "35px 22px",
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: 12,
    },

    sideAvatar: {
      width: 170,
      height: 170,
      borderRadius: "50%",
      objectFit: "cover",
      border: "5px solid #e8f1fc",
      backgroundColor: COLORS.white,
      maxWidth: "100%",
    },

    sideName: {
      fontSize: 21,
      fontWeight: 800,
      color: COLORS.navy,
      marginTop: 8,
    },

    sideMeta: {
      textAlign: "center",
      color: COLORS.muted,
      fontSize: 14,
      lineHeight: 1.7,
      overflowWrap: "anywhere",
    },

    roleBadge: {
      backgroundColor: "#eaf2fc",
      color: COLORS.navy,
      borderRadius: 20,
      padding: "7px 16px",
      fontSize: 12,
      fontWeight: 800,
    },

    detailsCard: {
      backgroundColor: COLORS.white,
      borderRadius: 18,
      padding: "30px 32px",
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
      minWidth: 0,
    },

    detailsHeading: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      paddingBottom: 18,
      borderBottom: `1px solid ${COLORS.border}`,
      marginBottom: 25,
    },

    headingIcon: {
      width: 40,
      height: 40,
      borderRadius: 11,
      backgroundColor: "#eaf2fc",
      color: COLORS.navy,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 20,
      fontWeight: 800,
    },

    detailsTitle: {
      fontSize: 20,
      fontWeight: 800,
      color: COLORS.navy,
      margin: 0,
    },

    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      columnGap: 28,
      rowGap: 24,
    },

    field: {
      display: "flex",
      flexDirection: "column",
      gap: 7,
      minWidth: 0,
    },

    label: {
      fontSize: 11,
      color: COLORS.muted,
      letterSpacing: "0.9px",
      textTransform: "uppercase",
      fontWeight: 800,
    },

    value: {
      fontSize: 15,
      color: COLORS.dark,
      fontWeight: 650,
      wordBreak: "break-word",
      overflowWrap: "anywhere",
      lineHeight: 1.6,
    },

    full: {
      gridColumn: "1 / -1",
    },

    footer: {
      textAlign: "center",
      marginTop: 30,
      color: "#dbe8f7",
      fontSize: 12,
    },
  };

  const detailField = (label, value, full = false) => (
    <div
      style={{
        ...styles.field,
        ...(full ? styles.full : {}),
      }}
    >
      <div style={styles.label}>{label}</div>
      <div style={styles.value}>{value}</div>
    </div>
  );

  return (
    <div className="vp-page" style={styles.page}>
      <style>{`
        .vp-page * {
          box-sizing: border-box;
        }

        .vp-edit-btn:hover {
          background-color: #19477f !important;
          transform: translateY(-1px);
        }

        .vp-edit-btn {
          transition: background-color 0.2s ease,
                      transform 0.2s ease;
        }

        @media (max-width: 850px) {
          .vp-section-row {
            grid-template-columns: 1fr !important;
          }

          .vp-side-card {
            padding: 28px 20px !important;
          }
        }

        @media (max-width: 600px) {
          .vp-header {
            padding: 0 20px !important;
          }

          .vp-header-tag {
            display: none;
          }

          .vp-main {
            padding: 35px 15px 60px !important;
            background-attachment: scroll !important;
          }

          .vp-hero-title {
            font-size: 30px !important;
          }

          .vp-header-card {
            flex-direction: column;
            text-align: center;
            padding: 25px 20px !important;
          }

          .vp-header-card .vp-name-block {
            width: 100%;
          }

          .vp-edit-btn {
            width: 100%;
          }

          .vp-details-card {
            padding: 25px 20px !important;
          }

          .vp-details-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* BluBus header */}
      <header
        className="vp-header"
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

        <span
          className="vp-header-tag"
          style={styles.headerTag}
        >
          Your journey, our priority
        </span>
      </header>

      <main
        className="vp-main"
        style={styles.main}
      >
        <div style={styles.container}>
          {/* Page heading */}
          <div style={styles.hero}>
            <div style={styles.eyebrow}>
              BLUBUS · MY ACCOUNT
            </div>

            <h1
              className="vp-hero-title"
              style={styles.heroTitle}
            >
              My Profile
            </h1>

            <p style={styles.heroText}>
              View your personal information and
              manage your BluBus account.
            </p>
          </div>

          {/* Profile summary */}
          <div
            className="vp-header-card"
            style={styles.headerCard}
          >
            <img
              src={imgSrc}
              alt="Profile"
              onError={() =>
                setImgSrc(defaultAvatar)
              }
              style={styles.avatar}
            />

            <div
              className="vp-name-block"
              style={styles.nameBlock}
            >
              <div style={styles.name}>
                {user.first_name} {user.last_name}
              </div>

              <div style={styles.sub}>
                {user.user_role || "User"}
                &nbsp; • &nbsp;
                ID: {user.user_id}
              </div>
            </div>

            {/* Existing navigation - unchanged */}
            <button
              type="button"
              className="vp-edit-btn"
              style={styles.editBtn}
              onClick={() =>
                navigate("/edit-profile", {
                  state: { user },
                })
              }
            >
              Edit Profile
            </button>
          </div>

          {/* Main profile content */}
          <div
            className="vp-section-row"
            style={styles.sectionRow}
          >
            {/* Left profile card */}
            <div
              className="vp-side-card"
              style={styles.sideCard}
            >
              <img
                src={imgSrc}
                alt="Profile large"
                onError={() =>
                  setImgSrc(defaultAvatar)
                }
                style={styles.sideAvatar}
              />

              <div style={styles.sideName}>
                {user.first_name} {user.last_name}
              </div>

              <div style={styles.roleBadge}>
                {user.user_role || "User"}
              </div>

              <div style={styles.sideMeta}>
                {user.email}
              </div>

              <div style={styles.sideMeta}>
                {user.mobile}
              </div>
            </div>

            {/* Right details card */}
            <div
              className="vp-details-card"
              style={styles.detailsCard}
            >
              <div style={styles.detailsHeading}>
                <div style={styles.headingIcon}>
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="16"
                      rx="2"
                    />
                    <circle
                      cx="9"
                      cy="10"
                      r="2"
                    />
                    <path d="M6 16c0-2 6-2 6 0" />
                    <path d="M15 9h3M15 13h3" />
                  </svg>
                </div>

                <h2 style={styles.detailsTitle}>
                  Profile Details
                </h2>
              </div>

              <div
                className="vp-details-grid"
                style={styles.grid}
              >
                {detailField(
                  "First Name",
                  user.first_name || "-"
                )}

                {detailField(
                  "Last Name",
                  user.last_name || "-"
                )}

                {detailField(
                  "Gender",
                  user.gender || "-"
                )}

                {detailField(
                  "Role",
                  user.user_role || "-"
                )}

                {detailField(
                  "Date of Birth",
                  formatDob(user.dob) || "-"
                )}

                {detailField(
                  "User ID",
                  user.user_id
                )}

                {detailField(
                  "Email",
                  user.email
                )}

                {detailField(
                  "Mobile",
                  user.mobile
                )}

                {detailField(
                  "Address",
                  user.address || "-",
                  true
                )}
              </div>
            </div>
          </div>

          <div style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}
