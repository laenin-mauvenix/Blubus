
import React, { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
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

export default function ChangePasswordPage() {
  const navigate = useNavigate();

  // Existing session email handling - unchanged
  const sessionEmail = (() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (!raw) return "";

      const obj = JSON.parse(raw);
      return obj?.email || obj?.email_id || "";
    } catch {
      return "";
    }
  })();

  // Existing states - unchanged
  const [step, setStep] = useState(
    sessionEmail ? 2 : 1
  );

  const [email, setEmail] = useState(
    sessionEmail || ""
  );

  const [otp, setOtp] = useState("");
  const [changeToken, setChangeToken] = useState("");
  const [pw, setPw] = useState("");
  const [cpw, setCpw] = useState("");
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  // Existing send OTP API - unchanged
  const onSendOtp = async (e) => {
    e.preventDefault();

    setMsg("");
    setOk(false);

    if (!email) {
      return setMsg(
        "Email not available. Please enter your email."
      );
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        "/change-password/otp/request",
        { email }
      );

      setMsg(data?.message || "OTP sent.");
      setOk(true);
      setStep(2);
    } catch (err) {
      const m =
        err.response?.data?.message ||
        "Failed to send OTP";

      setMsg(m);
      setOk(false);

      if (
        err.response?.status === 404 &&
        sessionEmail
      ) {
        setStep(1);
      }
    } finally {
      setLoading(false);
    }
  };

  // Existing verify OTP API - unchanged
  const onVerifyOtp = async (e) => {
    e.preventDefault();

    setMsg("");
    setOk(false);

    if (!otp) {
      return setMsg("Please enter the OTP.");
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        "/change-password/otp/verify",
        { email, otp }
      );

      setMsg(data?.message || "OTP verified.");
      setOk(true);

      setChangeToken(
        data?.changeSessionToken || ""
      );

      setStep(3);
    } catch (err) {
      const m =
        err.response?.data?.message ||
        "OTP verification failed";

      setMsg(m);
      setOk(false);
    } finally {
      setLoading(false);
    }
  };

  // Existing change password API - unchanged
  const onComplete = async (e) => {
    e.preventDefault();

    setMsg("");
    setOk(false);

    if (!pw || pw.length < 6) {
      return setMsg(
        "Password must be at least 6 characters."
      );
    }

    if (pw !== cpw) {
      return setMsg("Passwords do not match.");
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        "/change-password/complete",
        {
          changeSessionToken: changeToken,
          newPassword: pw,
        }
      );

      setMsg(
        data?.message ||
          "Password changed successfully."
      );

      setOk(true);

      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      const m =
        err.response?.data?.message ||
        "Failed to change password";

      setMsg(m);
      setOk(false);

      if (
        m.toLowerCase().includes(
          "session expired"
        )
      ) {
        setStep(sessionEmail ? 2 : 1);
        setOtp("");
        setPw("");
        setCpw("");
        setChangeToken("");
      }
    } finally {
      setLoading(false);
    }
  };

  // UI-only styles
  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      backgroundColor: COLORS.pale,
      color: COLORS.dark,
      fontFamily: "'Segoe UI', Arial, sans-serif",
      boxSizing: "border-box",
    },

    header: {
      height: 76,
      padding: "0 7%",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: COLORS.white,
      boxShadow:
        "0 2px 14px rgba(15,23,42,0.06)",
      boxSizing: "border-box",
    },

    brand: {
      fontSize: 30,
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
      padding: "55px 20px 85px",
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
      backgroundAttachment: "fixed",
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
      color: COLORS.white,
      marginBottom: 30,
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "2px",
      color: "#d4e3f5",
      marginBottom: 12,
    },

    heroTitle: {
      fontSize: 43,
      fontWeight: 800,
      lineHeight: 1.2,
      letterSpacing: "-1px",
      margin: "0 0 12px",
      color: COLORS.white,
    },

    heroText: {
      fontSize: 16,
      color: "#e2e8f0",
      lineHeight: 1.7,
      margin: 0,
    },

    card: {
      width: "100%",
      maxWidth: 560,
      margin: "0 auto",
      backgroundColor: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 18,
      boxShadow:
        "0 14px 38px rgba(0,0,0,0.15)",
      padding: "35px 34px",
      boxSizing: "border-box",
    },

    cardHeading: {
      textAlign: "center",
      marginBottom: 28,
    },

    iconBox: {
      width: 54,
      height: 54,
      margin: "0 auto 18px",
      borderRadius: 16,
      backgroundColor: "#eaf2fc",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: COLORS.navy,
      fontSize: 25,
      fontWeight: 800,
    },

    cardTitle: {
      color: COLORS.navy,
      fontSize: 24,
      fontWeight: 800,
      margin: "0 0 9px",
    },

    cardDescription: {
      color: COLORS.muted,
      fontSize: 13,
      lineHeight: 1.7,
      margin: 0,
    },

    stepRow: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      gap: 10,
      marginBottom: 28,
    },

    stepCircle: {
      width: 30,
      height: 30,
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 12,
      fontWeight: 800,
    },

    stepLine: {
      width: 45,
      height: 2,
      backgroundColor: COLORS.border,
    },

    form: {
      display: "grid",
      gap: 17,
    },

    field: {
      display: "grid",
      gap: 8,
    },

    label: {
      fontSize: 13,
      fontWeight: 700,
      color: COLORS.dark,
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

    emailBadge: {
      backgroundColor: "#f3f7fc",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      padding: "15px 16px",
      color: COLORS.navy,
      fontSize: 14,
      fontWeight: 700,
      overflowWrap: "anywhere",
    },

    button: {
      minHeight: 49,
      width: "100%",
      padding: "0 20px",
      backgroundColor: COLORS.navy,
      color: COLORS.white,
      border: "none",
      borderRadius: 10,
      cursor: "pointer",
      fontSize: 14,
      fontWeight: 700,
      boxShadow:
        "0 8px 18px rgba(18,59,112,0.16)",
    },

    secondaryButton: {
      minHeight: 45,
      width: "100%",
      padding: "0 20px",
      backgroundColor: "#edf4fc",
      color: COLORS.navy,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 10,
      cursor: "pointer",
      fontSize: 13,
      fontWeight: 700,
    },

    message: {
      padding: "12px 14px",
      borderRadius: 10,
      fontSize: 13,
      lineHeight: 1.6,
      fontWeight: 600,
    },

    footer: {
      marginTop: 30,
      color: "#d5e2f2",
      textAlign: "center",
      fontSize: 12,
    },
  };

  const getStepStyle = (number) => ({
    ...styles.stepCircle,
    backgroundColor:
      step >= number
        ? COLORS.navy
        : "#eaf2fc",
    color:
      step >= number
        ? COLORS.white
        : COLORS.muted,
  });

  const messageBox = msg ? (
    <div
      style={{
        ...styles.message,
        backgroundColor: ok
          ? "#edf8f1"
          : "#fff1f2",
        border: ok
          ? "1px solid #b7e1c4"
          : "1px solid #fecdd3",
        color: ok
          ? "#166534"
          : "#b42332",
      }}
      role="status"
    >
      {msg}
    </div>
  ) : null;

  return (
    <div className="cp-page" style={styles.page}>
      <style>{`
        .cp-page * {
          box-sizing: border-box;
        }

        .cp-input:focus {
          border-color: #123B70 !important;
          box-shadow:
            0 0 0 3px rgba(18,59,112,0.10);
        }

        .cp-button:hover:not(:disabled) {
          background-color: #19477f !important;
        }

        .cp-secondary-button:hover:not(:disabled) {
          background-color: #dce9f8 !important;
        }

        .cp-button:disabled,
        .cp-secondary-button:disabled {
          opacity: 0.65;
          cursor: not-allowed !important;
        }

        @media (max-width: 600px) {
          .cp-header {
            padding: 0 20px !important;
          }

          .cp-header-tag {
            display: none;
          }

          .cp-main {
            padding: 35px 15px 60px !important;
            background-attachment: scroll !important;
          }

          .cp-hero-title {
            font-size: 30px !important;
          }

          .cp-hero-text {
            font-size: 14px !important;
          }

          .cp-card {
            padding: 25px 20px !important;
          }

          .cp-card-title {
            font-size: 21px !important;
          }
        }
      `}</style>

      {/* Header */}
      <header
        className="cp-header"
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
          className="cp-header-tag"
          style={styles.headerTag}
        >
          Your journey, our priority
        </span>
      </header>

      <main
        className="cp-main"
        style={styles.main}
      >
        <div style={styles.container}>
          {/* Hero */}
          <div style={styles.hero}>
            <div style={styles.eyebrow}>
              BLUBUS · ACCOUNT SECURITY
            </div>

            <h1
              className="cp-hero-title"
              style={styles.heroTitle}
            >
              Change Password
            </h1>

            <p
              className="cp-hero-text"
              style={styles.heroText}
            >
              Secure your BluBus account by
              updating your password.
            </p>
          </div>

          {/* Password card */}
          <section
            className="cp-card"
            style={styles.card}
          >
            <div style={styles.cardHeading}>
              <div style={styles.iconBox}>
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                  />

                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
              </div>

              <h2
                className="cp-card-title"
                style={styles.cardTitle}
              >
                {step === 1
                  ? "Verify Your Email"
                  : step === 2
                  ? "OTP Verification"
                  : "Set New Password"}
              </h2>

              <p style={styles.cardDescription}>
                {step === 1
                  ? "Enter your registered email address to receive a verification code."
                  : step === 2
                  ? "Request a verification code and enter the OTP sent to your registered email."
                  : "Create a new password to complete your account security update."}
              </p>
            </div>

            {/* Visual step indicator */}
            <div style={styles.stepRow}>
              <div style={getStepStyle(1)}>
                1
              </div>

              <div style={styles.stepLine} />

              <div style={getStepStyle(2)}>
                2
              </div>

              <div style={styles.stepLine} />

              <div style={getStepStyle(3)}>
                3
              </div>
            </div>

            {/* STEP 1: Email */}
            {step === 1 && !sessionEmail && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSendOtp(e);
                }}
                style={styles.form}
              >
                <div style={styles.field}>
                  <label
                    htmlFor="email"
                    style={styles.label}
                  >
                    Email Address
                  </label>

                  <input
                    className="cp-input"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    style={styles.input}
                    placeholder="you@example.com"
                  />
                </div>

                {messageBox}

                <button
                  className="cp-button"
                  type="submit"
                  disabled={loading}
                  style={styles.button}
                >
                  {loading
                    ? "Sending…"
                    : "Send OTP"}
                </button>
              </form>
            )}

            {/* STEP 2: OTP verification */}
            {step === 2 && (
              <form
                onSubmit={onVerifyOtp}
                style={styles.form}
              >
                <div style={styles.field}>
                  <div style={styles.label}>
                    Registered Email
                  </div>

                  <div style={styles.emailBadge}>
                    {email}
                  </div>
                </div>

                {sessionEmail && (
                  <button
                    className="cp-secondary-button"
                    type="button"
                    disabled={loading}
                    onClick={onSendOtp}
                    style={styles.secondaryButton}
                  >
                    {loading
                      ? "Sending…"
                      : "Send OTP"}
                  </button>
                )}

                <div style={styles.field}>
                  <label
                    htmlFor="otp"
                    style={styles.label}
                  >
                    Enter OTP
                  </label>

                  <input
                    className="cp-input"
                    id="otp"
                    type="text"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value)
                    }
                    style={styles.input}
                    placeholder="6-digit code"
                  />
                </div>

                {messageBox}

                <button
                  className="cp-button"
                  type="submit"
                  disabled={loading}
                  style={styles.button}
                >
                  {loading
                    ? "Verifying…"
                    : "Verify OTP"}
                </button>
              </form>
            )}

            {/* STEP 3: New password */}
            {step === 3 && (
              <form
                onSubmit={onComplete}
                style={styles.form}
              >
                <div style={styles.field}>
                  <div style={styles.label}>
                    Registered Email
                  </div>

                  <div style={styles.emailBadge}>
                    {email}
                  </div>
                </div>

                <div style={styles.field}>
                  <label
                    htmlFor="pw"
                    style={styles.label}
                  >
                    New Password
                  </label>

                  <input
                    className="cp-input"
                    id="pw"
                    type="password"
                    value={pw}
                    onChange={(e) =>
                      setPw(e.target.value)
                    }
                    style={styles.input}
                    placeholder="Enter new password"
                  />
                </div>

                <div style={styles.field}>
                  <label
                    htmlFor="cpw"
                    style={styles.label}
                  >
                    Confirm New Password
                  </label>

                  <input
                    className="cp-input"
                    id="cpw"
                    type="password"
                    value={cpw}
                    onChange={(e) =>
                      setCpw(e.target.value)
                    }
                    style={styles.input}
                    placeholder="Re-enter new password"
                  />
                </div>

                {messageBox}

                <button
                  className="cp-button"
                  type="submit"
                  disabled={loading}
                  style={styles.button}
                >
                  {loading
                    ? "Changing…"
                    : "Change Password"}
                </button>
              </form>
            )}
          </section>

          <div style={styles.footer}>
            © BluBus · Travel made simple
          </div>
        </div>
      </main>
    </div>
  );
}
