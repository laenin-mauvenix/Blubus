
import React, {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  useParams,
  useNavigate,
} from "react-router-dom";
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
  const { id } = useParams();
  const defaultAvatar = "/images/default-avatar.png";

  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Existing image handling
  const versionKey = useMemo(
    () =>
      user?.last_updated_dttm
        ? String(user.last_updated_dttm)
        : "",
    [user?.last_updated_dttm]
  );

  const resolvedPhotoUrl = useMemo(() => {
    const url = user?.photo_url;

    if (!url) return null;

    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    const backendUrl =
      api.defaults.baseURL.replace(/\/api\/?$/, "");

    return `${backendUrl}${url}`;
  }, [user?.photo_url]);

  const srcWithBuster = useMemo(
    () => resolvedPhotoUrl || defaultAvatar,
    [resolvedPhotoUrl]
  );

  const [imgSrc, setImgSrc] =
    useState(defaultAvatar);

  // Existing API call - unchanged
  useEffect(() => {
    loadUser();
    setImgSrc(srcWithBuster);
  }, [srcWithBuster]);

  console.log("User Id: ", id);

  const loadUser = async () => {
    try {
      const response = await api.get(
        `/getUser/${id}`
      );

      setUser(response.data);
      console.log("User: ", user);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to load user"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDob = (raw) => {
    if (!raw) return "";

    const d = new Date(raw);

    const dd = String(d.getDate()).padStart(
      2,
      "0"
    );

    const mm = String(
      d.getMonth() + 1
    ).padStart(2, "0");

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
      padding: "0px 0px 75px",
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
      maxWidth: 1250,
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

    heading: {
      color: COLORS.white,
      fontSize: 40,
      fontWeight: 800,
      margin: "0 0 10px",
      letterSpacing: "-1px",
    },

    subtitle: {
      color: "#e2eaf5",
      fontSize: 15,
      margin: 0,
      lineHeight: 1.7,
    },

    headerCard: {
      background: COLORS.white,
      borderRadius: 16,
      padding: "26px 30px",
      display: "flex",
      alignItems: "center",
      gap: 20,
      boxShadow:
        "0 12px 32px rgba(0,0,0,0.14)",
      border: `1px solid ${COLORS.border}`,
    },

    avatar: {
      width: 92,
      height: 92,
      borderRadius: "50%",
      objectFit: "cover",
      border: "3px solid #dbe7f6",
      background: COLORS.white,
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
    },

    sub: {
      marginTop: 7,
      color: COLORS.muted,
      fontSize: 14,
      overflowWrap: "anywhere",
    },

    editBtn: {
      padding: "12px 20px",
      borderRadius: 9,
      background: COLORS.navy,
      color: COLORS.white,
      border: `1px solid ${COLORS.navy}`,
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 13,
      boxShadow:
        "0 5px 14px rgba(18,54,101,0.22)",
      whiteSpace: "nowrap",
    },

    sectionRow: {
      marginTop: 22,
      display: "grid",
      gridTemplateColumns:
        "330px minmax(0, 1fr)",
      gap: 22,
      alignItems: "stretch",
    },

    sideCard: {
      background: COLORS.white,
      borderRadius: 16,
      padding: "30px 22px",
      border: `1px solid ${COLORS.border}`,
      boxShadow:
        "0 12px 30px rgba(0,0,0,0.12)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 14,
    },

    sideAvatar: {
      width: 170,
      height: 170,
      borderRadius: "50%",
      objectFit: "cover",
      border: "4px solid #dbe7f6",
      background: COLORS.white,
      boxShadow:
        "0 8px 20px rgba(18,54,101,0.10)",
      maxWidth: "100%",
    },

    sideName: {
      fontSize: 19,
      fontWeight: 800,
      color: COLORS.navy,
      textAlign: "center",
      marginTop: 4,
    },

    sideMeta: {
      textAlign: "center",
      color: COLORS.muted,
      fontSize: 13,
      overflowWrap: "anywhere",
      maxWidth: "100%",
    },

    detailsCard: {
      background: COLORS.white,
      borderRadius: 16,
      padding: "30px",
      border: `1px solid ${COLORS.border}`,
      boxShadow:
        "0 12px 30px rgba(0,0,0,0.12)",
      minWidth: 0,
    },

    detailsTitle: {
      fontSize: 20,
      fontWeight: 800,
      margin: "0 0 8px",
      color: COLORS.navy,
    },

    detailsSubtitle: {
      color: COLORS.muted,
      fontSize: 13,
      margin: "0 0 26px",
    },

    grid: {
      display: "grid",
      gridTemplateColumns:
        "repeat(2, minmax(0, 1fr))",
      gap: "22px 24px",
    },

    field: {
      display: "flex",
      flexDirection: "column",
      gap: 8,
      minWidth: 0,
    },

    label: {
      fontSize: 12,
      color: COLORS.muted,
      letterSpacing: "0.5px",
      textTransform: "uppercase",
      fontWeight: 800,
    },

    value: {
      fontSize: 15,
      color: COLORS.dark,
      fontWeight: 600,
      wordBreak: "break-word",
      overflowWrap: "anywhere",
    },

    full: {
      gridColumn: "1 / -1",
    },

    footer: {
      textAlign: "center",
      color: "#dbe8f7",
      fontSize: 12,
      marginTop: 28,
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

  if (loading) {
    return (
      <div
        style={{
          ...styles.page,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            background: COLORS.white,
            padding: "25px 45px",
            borderRadius: 14,
            color: COLORS.navy,
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div
      className="ud-page"
      style={styles.page}
    >
      <style>{`
        .ud-page * {
          box-sizing: border-box;
        }

        .ud-edit-btn:hover {
          background: #19477f !important;
        }

        @media (max-width: 900px) {
          .ud-section-row {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 600px) {
          .ud-page {
            padding: 30px 14px 55px !important;
            background-attachment: scroll !important;
          }

          .ud-heading {
            font-size: 30px !important;
          }

          .ud-header-card {
            flex-wrap: wrap;
            padding: 22px 18px !important;
          }

          .ud-edit-btn {
            width: 100%;
          }

          .ud-details-card {
            padding: 22px 18px !important;
          }

          .ud-grid {
            grid-template-columns: 1fr !important;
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
            className="ud-heading"
            style={styles.heading}
          >
            User Details
          </h1>

          <p style={styles.subtitle}>
            View and manage user
            information.
          </p>
        </div>

        {/* Profile header */}
        <div
          className="ud-header-card"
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

          <div style={styles.nameBlock}>
            <div style={styles.name}>
              {user.first_name}{" "}
              {user.last_name}
            </div>

            <div style={styles.sub}>
              {user.user_role || "User"}
              {"  "}•{"  "}
              ID: {user.user_id}
            </div>
          </div>

          {/* Existing navigation - unchanged */}
          <button
            type="button"
            className="ud-edit-btn"
            style={styles.editBtn}
            onClick={() =>
              navigate(
                "/user-edit-profile",
                { state: { user } }
              )
            }
          >
            Edit Profile
          </button>
        </div>

        {/* Profile details layout */}
        <div
          className="ud-section-row"
          style={styles.sectionRow}
        >
          {/* Left profile card */}
          <div style={styles.sideCard}>
            <img
              src={imgSrc}
              alt="Profile large"
              onError={() =>
                setImgSrc(defaultAvatar)
              }
              style={styles.sideAvatar}
            />

            <div style={styles.sideName}>
              {user.first_name}{" "}
              {user.last_name}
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
            className="ud-details-card"
            style={styles.detailsCard}
          >
            <h2 style={styles.detailsTitle}>
              Profile Details
            </h2>

            <p style={styles.detailsSubtitle}>
              Personal information and account
              details of the selected user.
            </p>

            <div
              className="ud-grid"
              style={styles.grid}
            >
              <div style={styles.field}>
                <div style={styles.label}>
                  First Name
                </div>

                <div style={styles.value}>
                  {user.first_name || "-"}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Last Name
                </div>

                <div style={styles.value}>
                  {user.last_name || "-"}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Gender
                </div>

                <div style={styles.value}>
                  {user.gender || "-"}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Role
                </div>

                <div style={styles.value}>
                  {user.user_role || "-"}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Date of Birth
                </div>

                <div style={styles.value}>
                  {formatDob(user.dob) || "-"}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  User ID
                </div>

                <div style={styles.value}>
                  {user.user_id}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Email
                </div>

                <div style={styles.value}>
                  {user.email}
                </div>
              </div>

              <div style={styles.field}>
                <div style={styles.label}>
                  Mobile
                </div>

                <div style={styles.value}>
                  {user.mobile}
                </div>
              </div>

              <div
                style={{
                  ...styles.field,
                  ...styles.full,
                }}
              >
                <div style={styles.label}>
                  Address
                </div>

                <div style={styles.value}>
                  {user.address || "-"}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          © BluBus · Travel made simple
        </div>
      </div>
    </div>
  );
}
