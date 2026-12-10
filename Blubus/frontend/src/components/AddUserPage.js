
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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

const Field = ({ label, htmlFor, children, error, hint }) => (
  <div className="au-field">
    <label htmlFor={htmlFor} className="au-label">
      {label}
    </label>

    {children}

    {hint ? (
      <div className="au-hint">{hint}</div>
    ) : null}

    {error ? (
      <div className="au-error">{error}</div>
    ) : null}
  </div>
);

export default function AddUserPage() {
  // Existing form state - unchanged
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    dob: "",
    gender: "",
    address: "",
    mobile: "",
    email: "",
    user_id: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState({});

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 480
      : false
  );

  useEffect(() => {
    const onResize = () =>
      setIsMobile(window.innerWidth <= 480);

    window.addEventListener("resize", onResize, {
      passive: true,
    });

    return () =>
      window.removeEventListener("resize", onResize);
  }, []);

  const navigate = useNavigate();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/;

  // Existing field change logic - unchanged
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Existing mobile validation API - unchanged
  const validateMobileOnBlur = async () => {
    const value = (form.mobile || "").trim();

    if (!value) {
      setErrors((prev) => ({
        ...prev,
        mobile: undefined,
      }));
      return;
    }

    if (!mobileRegex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        mobile:
          "Please enter a valid 10-digit mobile number",
      }));
      return;
    }

    setChecking((prev) => ({
      ...prev,
      mobile: true,
    }));

    try {
      const { data } = await api.get("/users/check", {
        params: {
          field: "mobile",
          value,
        },
      });

      if (data.exists) {
        setErrors((prev) => ({
          ...prev,
          mobile:
            data.message ||
            "Mobile number already registered.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          mobile: undefined,
        }));
      }
    } finally {
      setChecking((prev) => ({
        ...prev,
        mobile: false,
      }));
    }
  };

  // Existing email validation API - unchanged
  const validateEmailOnBlur = async () => {
    const value = (form.email || "").trim();

    if (!value) {
      setErrors((prev) => ({
        ...prev,
        email: undefined,
      }));
      return;
    }

    if (!emailRegex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        email: "Please enter a valid email address",
      }));
      return;
    }

    setChecking((prev) => ({
      ...prev,
      email: true,
    }));

    try {
      const { data } = await api.get("/users/check", {
        params: {
          field: "email",
          value,
        },
      });

      if (data.exists) {
        setErrors((prev) => ({
          ...prev,
          email:
            data.message ||
            "Email ID already registered.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          email: undefined,
        }));
      }
    } finally {
      setChecking((prev) => ({
        ...prev,
        email: false,
      }));
    }
  };

  // Existing user ID validation API - unchanged
  const validateUserIdOnBlur = async () => {
    const value = (form.user_id || "").trim();

    if (!value) {
      setErrors((prev) => ({
        ...prev,
        user_id: undefined,
      }));
      return;
    }

    setChecking((prev) => ({
      ...prev,
      user_id: true,
    }));

    try {
      const { data } = await api.get("/users/check", {
        params: {
          field: "user_id",
          value,
        },
      });

      if (data.exists) {
        setErrors((prev) => ({
          ...prev,
          user_id:
            data.message ||
            "User ID already registered.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          user_id: undefined,
        }));
      }
    } finally {
      setChecking((prev) => ({
        ...prev,
        user_id: false,
      }));
    }
  };

  // Existing submit functionality - unchanged
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.first_name ||
      !form.last_name ||
      !form.dob ||
      !form.gender ||
      !form.address ||
      !form.mobile ||
      !form.email ||
      !form.user_id ||
      !form.password ||
      !form.confirm_password
    ) {
      alert("Please enter all the details");
      return;
    }

    if (!mobileRegex.test(form.mobile)) {
      alert(
        "Please enter a valid 10-digit mobile number"
      );
      return;
    }

    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (form.password !== form.confirm_password) {
      alert(
        "Password and Confirm Password do not match"
      );
      return;
    }

    if (checking.mobile) {
      alert(
        "Please wait until the mobile number is validated."
      );
      return;
    }

    if (errors.mobile) {
      alert(errors.mobile);
      return;
    }

    try {
      await api.post("/addUser", form);

      alert("User saved successfully");
      navigate("/book-ticket");
    } catch (err) {
      const msgs = err.response?.data?.messages;

      if (Array.isArray(msgs) && msgs.length) {
        alert(msgs.join("\n"));

        const fieldErrs = {};

        msgs.forEach((m) => {
          const lower = m.toLowerCase();

          if (lower.includes("user id")) {
            fieldErrs.user_id = m;
          }

          if (lower.includes("email")) {
            fieldErrs.email = m;
          }

          if (lower.includes("mobile")) {
            fieldErrs.mobile = m;
          }
        });

        setErrors((prev) => ({
          ...prev,
          ...fieldErrs,
        }));
      } else if (err.response?.data?.message) {
        alert(err.response.data.message);
      } else {
        alert("Error saving user");
      }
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
      backgroundAttachment: isMobile
        ? "scroll"
        : "fixed",
      backgroundRepeat: "no-repeat",
      padding: isMobile
        ? "30px 14px 55px"
        : "0px 0px 80px",
      boxSizing: "border-box",
      overflowX: "hidden",
      overflowY: "auto",
      touchAction: "auto",
    },

    container: {
      width: "100%",
      maxWidth: 1180,
      margin: "0 auto",
    },

    hero: {
      textAlign: "center",
      color: COLORS.white,
      marginBottom: 30,
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      color: "#c9ddf4",
      marginBottom: 12,
    },

    heroTitle: {
      fontSize: isMobile ? 30 : 42,
      fontWeight: 800,
      color: COLORS.white,
      letterSpacing: "-1px",
      margin: "0 0 12px",
    },

    heroText: {
      fontSize: isMobile ? 14 : 16,
      color: "#e2eaf5",
      lineHeight: 1.7,
      margin: 0,
    },

    canvas: {
      width: "100%",
      backgroundColor: COLORS.white,
      borderRadius: 18,
      overflow: "hidden",
      border: `1px solid ${COLORS.border}`,
      boxShadow: "0 16px 45px rgba(0,0,0,0.16)",
    },

    cardHeader: {
      padding: isMobile
        ? "25px 20px"
        : "28px 35px",
      background:
        "linear-gradient(110deg, #123665, #19477f)",
      color: COLORS.white,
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
      fontSize: isMobile ? 20 : 25,
      fontWeight: 800,
      margin: "0 0 6px",
      color: COLORS.white,
    },

    cardSubtitle: {
      fontSize: 13,
      color: "#dce9f8",
      lineHeight: 1.5,
      margin: 0,
    },

    form: {
      padding: isMobile
        ? "24px 18px"
        : "34px 38px 38px",
      display: "grid",
      gap: isMobile ? 24 : 30,
    },

    section: {
      display: "grid",
      gap: 20,
    },

    sectionHeading: {
      display: "flex",
      alignItems: "center",
      gap: 12,
      paddingBottom: 15,
      borderBottom: `1px solid ${COLORS.border}`,
    },

    sectionNumber: {
      width: 33,
      height: 33,
      borderRadius: 9,
      backgroundColor: "#eaf2fc",
      color: COLORS.navy,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: 800,
      fontSize: 12,
      flexShrink: 0,
    },

    sectionTitle: {
      fontSize: 17,
      fontWeight: 800,
      color: COLORS.navy,
      margin: 0,
    },

    grid2: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(2, minmax(0, 1fr))",
      gap: isMobile ? 18 : 24,
    },

    grid3: {
      display: "grid",
      gridTemplateColumns: isMobile
        ? "1fr"
        : "repeat(3, minmax(0, 1fr))",
      gap: isMobile ? 18 : 24,
    },

    input: {
      width: "100%",
      height: 49,
      padding: "0 15px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      backgroundColor: COLORS.white,
      color: COLORS.dark,
      fontSize: 14,
      outline: "none",
      boxSizing: "border-box",
    },

    btnRow: {
      display: "flex",
      justifyContent: "center",
      gap: 14,
      flexWrap: "wrap",
      paddingTop: 5,
    },

    primaryBtn: {
      minWidth: 150,
      minHeight: 48,
      padding: "0 24px",
      border: "none",
      borderRadius: 10,
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
      boxShadow:
        "0 7px 16px rgba(18,54,101,0.17)",
      opacity: checking.mobile ? 0.7 : 1,
    },

    secondaryBtn: {
      minWidth: 150,
      minHeight: 48,
      padding: "0 24px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      backgroundColor: "#edf4fc",
      color: COLORS.navy,
      fontSize: 14,
      fontWeight: 700,
      cursor: "pointer",
    },

    footer: {
      marginTop: 30,
      textAlign: "center",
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
    <div className="au-page" style={styles.shell}>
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
      <style>{`
        .au-page * {
          box-sizing: border-box;
        }

        .au-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .au-label {
          font-size: 13px;
          font-weight: 700;
          color: #0b2547;
        }

        .au-hint {
          font-size: 12px;
          color: #687d98;
        }

        .au-error {
          font-size: 12px;
          color: #b91c1c;
          line-height: 1.5;
        }

        .au-input:focus {
          border-color: #123665 !important;
          box-shadow:
            0 0 0 3px rgba(18,54,101,0.10);
        }

        .au-primary-btn:hover:not(:disabled) {
          background-color: #19477f !important;
        }

        .au-secondary-btn:hover {
          background-color: #dce9f8 !important;
        }

        .au-primary-btn:disabled {
          cursor: not-allowed !important;
        }

        @media (max-width: 800px) {
          .au-grid3 {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 600px) {
          .au-hero-title {
            font-size: 30px !important;
          }

          .au-card-header {
            padding: 24px 18px !important;
          }

          .au-form {
            padding: 24px 18px !important;
          }

          .au-grid2,
          .au-grid3 {
            grid-template-columns: 1fr !important;
          }

          .au-btn-row {
            flex-direction: column;
          }

          .au-btn-row button {
            width: 100%;
          }
        }
      `}</style>
	  
      <div style={styles.container}>
        {/* Page heading */}
        <div style={styles.hero}>
          <div style={styles.eyebrow}>
            BLUBUS · USER MANAGEMENT
          </div>

          <h1
            className="au-hero-title"
            style={styles.heroTitle}
          >
            Add New User
          </h1>

          <p style={styles.heroText}>
            Register a new user and manage
            account information securely.
          </p>
        </div>

        {/* Registration card */}
        <div style={styles.canvas}>
          <div
            className="au-card-header"
            style={styles.cardHeader}
          >
            <div style={styles.headerIcon}>
              <svg
                width="25"
                height="25"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M20 8v6M23 11h-6" />
              </svg>
            </div>

            <div>
              <h2 style={styles.cardTitle}>
                User Registration
              </h2>

              <p style={styles.cardSubtitle}>
                Complete the details below
                to create a BluBus account.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="au-form"
            style={styles.form}
          >
            {/* Section 1: Personal information */}
            <section style={styles.section}>
              {sectionHeading(
                "01",
                "Personal Information"
              )}

              <div
                className="au-grid2"
                style={styles.grid2}
              >
                <Field
                  label="First Name"
                  htmlFor="first_name"
                >
                  <input
                    className="au-input"
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={form.first_name}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </Field>

                <Field
                  label="Last Name"
                  htmlFor="last_name"
                >
                  <input
                    className="au-input"
                    id="last_name"
                    name="last_name"
                    type="text"
                    value={form.last_name}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </Field>
              </div>

              <div
                className="au-grid2"
                style={styles.grid2}
              >
                <Field
                  label="Date of Birth"
                  htmlFor="dob"
                >
                  <input
                    className="au-input"
                    id="dob"
                    name="dob"
                    type="date"
                    value={form.dob}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </Field>

                <Field
                  label="Gender"
                  htmlFor="gender"
                >
                  <select
                    className="au-input"
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    style={styles.input}
                  >
                    <option value="" disabled>
                      Select Gender
                    </option>

                    <option value="Male">
                      Male
                    </option>

                    <option value="Female">
                      Female
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </Field>
              </div>
            </section>

            {/* Section 2: Contact information */}
            <section style={styles.section}>
              {sectionHeading(
                "02",
                "Contact Information"
              )}

              <div
                className="au-grid2"
                style={styles.grid2}
              >
                <Field
                  label="Mobile"
                  htmlFor="mobile"
                  error={errors.mobile}
                  hint={
                    checking.mobile
                      ? "Checking…"
                      : undefined
                  }
                >
                  <input
                    className="au-input"
                    id="mobile"
                    name="mobile"
                    type="text"
                    value={form.mobile}
                    onChange={handleChange}
                    onBlur={validateMobileOnBlur}
                    aria-invalid={!!errors.mobile}
                    style={{
                      ...styles.input,
                      borderColor: errors.mobile
                        ? "#b91c1c"
                        : COLORS.border,
                    }}
                  />
                </Field>

                <Field
                  label="Email"
                  htmlFor="email"
                  error={errors.email}
                  hint={
                    checking.email
                      ? "Checking…"
                      : undefined
                  }
                >
                  <input
                    className="au-input"
                    id="email"
                    name="email"
                    type="text"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={validateEmailOnBlur}
                    aria-invalid={!!errors.email}
                    style={{
                      ...styles.input,
                      borderColor: errors.email
                        ? "#b91c1c"
                        : COLORS.border,
                    }}
                  />
                </Field>
              </div>

              <Field
                label="Address"
                htmlFor="address"
              >
                <input
                  className="au-input"
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>
            </section>

            {/* Section 3: Account information */}
            <section style={styles.section}>
              {sectionHeading(
                "03",
                "Account Credentials"
              )}

              <div
                className="au-grid3"
                style={styles.grid3}
              >
                <Field
                  label="User ID"
                  htmlFor="user_id"
                  error={errors.user_id}
                  hint={
                    checking.user_id
                      ? "Checking…"
                      : undefined
                  }
                >
                  <input
                    className="au-input"
                    id="user_id"
                    name="user_id"
                    type="text"
                    value={form.user_id}
                    onChange={handleChange}
                    onBlur={validateUserIdOnBlur}
                    aria-invalid={!!errors.user_id}
                    style={{
                      ...styles.input,
                      borderColor: errors.user_id
                        ? "#b91c1c"
                        : COLORS.border,
                    }}
                  />
                </Field>

                <Field
                  label="Password"
                  htmlFor="password"
                >
                  <input
                    className="au-input"
                    id="password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </Field>

                <Field
                  label="Confirm Password"
                  htmlFor="confirm_password"
                >
                  <input
                    className="au-input"
                    id="confirm_password"
                    name="confirm_password"
                    type="password"
                    value={form.confirm_password}
                    onChange={handleChange}
                    style={styles.input}
                  />
                </Field>
              </div>
            </section>

            {/* Existing buttons and actions */}
            <div
              className="au-btn-row"
              style={styles.btnRow}
            >
              <button
                className="au-primary-btn"
                type="submit"
                disabled={!!checking.mobile}
                style={styles.primaryBtn}
              >
                Submit
              </button>

              <button
                className="au-secondary-btn"
                type="button"
                onClick={() => navigate("/")}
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
