
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useLocation,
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

function EditProfilePage() {
  const location = useLocation();
  const navigate = useNavigate();

  const user =
    location.state?.user ||
    JSON.parse(sessionStorage.getItem("user"));

  const defaultAvatar = "/images/default-avatar.png";

  // Existing image handling - unchanged
  const versionKey = useMemo(
    () =>
      user?.last_updated_dttm
        ? String(user.last_updated_dttm)
        : String(Date.now()),
    [user?.last_updated_dttm]
  );

  const resolvedPhotoUrl = useMemo(() => {
    const url = user?.photo_url;

    if (!url) {
      return null;
    }

    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    const serverUrl =
      api.defaults.baseURL.replace(/\/api\/?$/, "");

    return `${serverUrl}${url}`;
  }, [user?.photo_url]);

  const srcWithBuster = useMemo(() => {
    if (!resolvedPhotoUrl) {
      return defaultAvatar;
    }

    return `${resolvedPhotoUrl}?v=${encodeURIComponent(
      versionKey
    )}`;
  }, [resolvedPhotoUrl, versionKey]);

  const [imgSrc, setImgSrc] = useState(defaultAvatar);

  useEffect(() => {
    setImgSrc(srcWithBuster);
  }, [srcWithBuster]);

  const initialPreview = useMemo(
    () =>
      resolvedPhotoUrl
        ? `${resolvedPhotoUrl}?v=${encodeURIComponent(
            versionKey
          )}`
        : defaultAvatar,
    [resolvedPhotoUrl, versionKey]
  );

  // Existing form state - unchanged
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    address: "",
  });

  const [photoAction, setPhotoAction] =
    useState("keep");

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [preview, setPreview] =
    useState(initialPreview);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    setFormData({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      address: user.address || "",
    });

    setPreview(initialPreview);
  }, [user, initialPreview]);

  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) =>
    setFormData((s) => ({
      ...s,
      [e.target.name]: e.target.value,
    }));

  const onPickFile = () =>
    fileInputRef.current?.click();

  // Existing upload validation - unchanged
  const onFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (
      !/^image\/(png|jpe?g|webp)$/i.test(file.type) ||
      file.size > 3 * 1024 * 1024
    ) {
      alert(
        "Please choose a JPG/PNG/WebP up to 3 MB."
      );
      return;
    }

    setSelectedFile(file);
    setPhotoAction("replace");

    const objUrl = URL.createObjectURL(file);
    setPreview(objUrl);
  };

  const onRemovePhoto = () => {
    setSelectedFile(null);
    setPhotoAction("remove");
    setPreview(defaultAvatar);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Existing API and navigation - unchanged
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const fd = new FormData();

      fd.append("user_id", user.user_id);
      fd.append(
        "first_name",
        formData.first_name ?? ""
      );
      fd.append(
        "last_name",
        formData.last_name ?? ""
      );
      fd.append(
        "address",
        formData.address ?? ""
      );
      fd.append("photo_action", photoAction);

      if (
        photoAction === "replace" &&
        selectedFile
      ) {
        fd.append("photo", selectedFile);
      }

      const resp = await api.put(
        "/editProfile",
        fd
      );

      const updatedUser =
        resp?.data?.user || user;

      if (updatedUser.photo_url) {
        updatedUser.photo_url =
          `${updatedUser.photo_url}?v=${Date.now()}`;
      }

      const id = updatedUser.id;

      sessionStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      navigate("/profile", {
        state: { user: updatedUser },
      });
    } catch (err) {
      console.error(
        "Error in edit profile API:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
          "Error updating profile"
      );
    }
  };

  if (!user) return null;

  // UI styles
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      padding: "0pxpx 0px 75px",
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

    saveBtn: {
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

    sideTitle: {
      color: COLORS.navy,
      fontSize: 17,
      fontWeight: 800,
      margin: 0,
    },

    sideSubtitle: {
      color: COLORS.muted,
      fontSize: 12,
      textAlign: "center",
      lineHeight: 1.6,
      margin: 0,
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
    },

    btnRow: {
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 10,
      marginTop: 6,
    },

    btnPrimary: {
      padding: "11px 16px",
      background: COLORS.navy,
      color: COLORS.white,
      border: "none",
      borderRadius: 9,
      cursor: "pointer",
      fontSize: 13,
      fontWeight: 700,
    },

    btnGray: {
      padding: "11px 16px",
      background: "#64748b",
      color: COLORS.white,
      border: "none",
      borderRadius: 9,
      cursor: "pointer",
      fontSize: 13,
      fontWeight: 700,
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
      gap: "20px 24px",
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
      overflowWrap: "anywhere",
      padding: "12px 0",
      minHeight: 45,
    },

    input: {
      width: "100%",
      padding: "12px 14px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 9,
      fontSize: 15,
      color: COLORS.dark,
      background: COLORS.white,
      outline: "none",
      boxSizing: "border-box",
    },

    full: {
      gridColumn: "1 / -1",
    },

    actionRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: 12,
      marginTop: 28,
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

  return (
    <div
      className="ep-page"
      style={styles.page}
    >
      <style>{`
        .ep-page * {
          box-sizing: border-box;
        }

        .ep-input:focus {
          border-color: #123665 !important;
          box-shadow:
            0 0 0 3px rgba(18,54,101,0.10);
        }

        .ep-primary:hover {
          background: #19477f !important;
        }

        .ep-secondary:hover {
          background: #475569 !important;
        }

        @media (max-width: 900px) {
          .ep-section-row {
            grid-template-columns: 1fr !important;
          }

          .ep-side-card {
            min-height: auto;
          }
        }

        @media (max-width: 600px) {
          .ep-page {
            padding: 30px 14px 55px !important;
            background-attachment: scroll !important;
          }

          .ep-heading {
            font-size: 30px !important;
          }

          .ep-header-card {
            flex-wrap: wrap;
            padding: 22px 18px !important;
          }

          .ep-header-save {
            width: 100%;
          }

          .ep-details-card {
            padding: 22px 18px !important;
          }

          .ep-grid {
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
            BLUBUS · MY ACCOUNT
          </div>

          <h1
            className="ep-heading"
            style={styles.heading}
          >
            Edit Profile
          </h1>

          <p style={styles.subtitle}>
            Update your personal information
            and profile picture.
          </p>
        </div>

        {/* Profile header */}
        <div
          className="ep-header-card"
          style={styles.headerCard}
        >
          <img
            src={preview}
            alt="Profile"
            onError={(e) => {
              e.currentTarget.src = defaultAvatar;
            }}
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

          <button
            type="button"
            className="ep-primary ep-header-save"
            style={styles.saveBtn}
            onClick={handleSubmit}
          >
            Save Changes
          </button>
        </div>

        {/* Main profile content */}
        <div
          className="ep-section-row"
          style={styles.sectionRow}
        >
          {/* Photo card */}
          <div
            className="ep-side-card"
            style={styles.sideCard}
          >
            <h2 style={styles.sideTitle}>
              Profile Picture
            </h2>

            <p style={styles.sideSubtitle}>
              Personalize your BluBus account
              with a profile photo.
            </p>

            <img
              src={preview}
              alt="Profile large"
              onError={(e) => {
                e.currentTarget.src =
                  defaultAvatar;
              }}
              style={styles.sideAvatar}
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onFileChange}
              style={{ display: "none" }}
            />

            <div style={styles.btnRow}>
              <button
                type="button"
                className="ep-primary"
                onClick={onPickFile}
                style={styles.btnPrimary}
              >
                Add / Replace
              </button>

              <button
                type="button"
                className="ep-secondary"
                onClick={onRemovePhoto}
                style={styles.btnGray}
              >
                Remove
              </button>
            </div>

            <div
              style={{
                color: COLORS.muted,
                fontSize: 12,
                textAlign: "center",
              }}
            >
              JPG/PNG/WebP, up to 3 MB
            </div>

            <div style={styles.sideMeta}>
              {user.email}
            </div>

            <div style={styles.sideMeta}>
              {user.mobile}
            </div>
          </div>

          {/* Editable profile details */}
          <form
            onSubmit={handleSubmit}
            className="ep-details-card"
            style={styles.detailsCard}
          >
            <h2 style={styles.detailsTitle}>
              Edit Profile Details
            </h2>

            <p style={styles.detailsSubtitle}>
              Manage your personal details
              and account information.
            </p>

            <div
              className="ep-grid"
              style={styles.grid}
            >
              <div style={styles.field}>
                <label style={styles.label}>
                  First Name
                </label>

                <input
                  className="ep-input"
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>
                  Last Name
                </label>

                <input
                  className="ep-input"
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  style={styles.input}
                />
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
                  {user.dob
                    ? new Date(
                        user.dob
                      ).toLocaleDateString("en-GB")
                    : "-"}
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
                <label style={styles.label}>
                  Address
                </label>

                <input
                  className="ep-input"
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
            </div>

            {/* Existing action buttons */}
            <div style={styles.actionRow}>
              <button
                type="submit"
                className="ep-primary"
                style={styles.saveBtn}
              >
                Save Changes
              </button>

              <button
                type="button"
                className="ep-secondary"
                onClick={() =>
                  navigate("/profile", {
                    state: { user },
                  })
                }
                style={{
                  ...styles.saveBtn,
                  background: "#64748b",
                  borderColor: "#64748b",
                  boxShadow: "none",
                }}
              >
                Cancel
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

export default EditProfilePage;
