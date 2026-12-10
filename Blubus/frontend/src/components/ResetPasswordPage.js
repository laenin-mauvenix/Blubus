
import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate, useSearchParams } from "react-router-dom";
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

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [valid, setValid] = useState(null);
  const [pw, setPw] = useState("");
  const [cpw, setCpw] = useState("");
  const [msg, setMsg] = useState("");

  const navigate = useNavigate();

  // Existing token validation - unchanged
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { data } = await api.get(
          "/password/validate",
          { params: { token } }
        );

        if (mounted) {
          setValid(Boolean(data.valid));
        }
      } catch {
        if (mounted) {
          setValid(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [token]);

  // Existing reset functionality - unchanged
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!pw || pw.length < 6) {
      return setMsg(
        "Password must be at least 6 characters."
      );
    }

    if (pw !== cpw) {
      return setMsg("Passwords do not match.");
    }

    try {
      const { data } = await api.post(
        "/password/reset",
        {
          token,
          newPassword: pw,
        }
      );

      setMsg(
        data.message ||
          "Password reset successful."
      );

      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      const m =
        err.response?.data?.message ||
        "Reset failed";

      setMsg(m);
    }
  };

  // UI styles
  const styles = {
    shell: {
      minHeight: "100vh",
      width: "100%",
      padding: "40px 20px",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      backgroundImage: `
        linear-gradient(
          110deg,
          rgba(11,37,71,0.94) 0%,
          rgba(18,54,101,0.88) 55%,
          rgba(17,46,80,0.82) 100%
        ),
        url(${LoginBackground2})
      `,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
      overflowX: "hidden",
      overflowY: "auto",
      touchAction: "auto",
      boxSizing: "border-box",
      fontFamily: "'Segoe UI', Arial, sans-serif",
    },

    canvas: {
      width: "100%",
      maxWidth: 480,
      margin: "0 auto",
    },

    brand: {
      textAlign: "center",
      marginBottom: 26,
    },

    brandLabel: {
      color: "#c8dff8",
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: "3px",
      marginBottom: 10,
    },

    brandTitle: {
      color: COLORS.white,
      fontSize: 42,
      fontWeight: 800,
      letterSpacing: "-1px",
      margin: 0,
    },

    brandSubtitle: {
      color: "#e0eaf5",
      fontSize: 14,
      lineHeight: 1.6,
      marginTop: 10,
    },

    card: {
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 18,
      padding: "38px 34px",
      boxShadow:
        "0 18px 45px rgba(0,0,0,0.22)",
    },

    heading: {
      textAlign: "center",
      color: COLORS.navy,
      fontSize: 27,
      fontWeight: 800,
      margin: "0 0 10px",
      letterSpacing: "-0.5px",
    },

    description: {
      textAlign: "center",
      color: COLORS.muted,
      fontSize: 13.5,
      lineHeight: 1.7,
      margin: "0 0 28px",
    },

    form: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
    },

    label: {
      fontSize: 13,
      fontWeight: 700,
      color: COLORS.dark,
      marginBottom: 2,
    },

    input: {
      width: "100%",
      padding: "13px 15px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 9,
      fontSize: 14,
      background: COLORS.white,
      color: COLORS.dark,
      outline: "none",
      boxSizing: "border-box",
    },

    button: {
      width: "100%",
      padding: "13px 18px",
      marginTop: 10,
      background: COLORS.navy,
      color: COLORS.white,
      border: "none",
      borderRadius: 9,
      cursor: "pointer",
      fontSize: 14,
      fontWeight: 700,
      boxShadow:
        "0 5px 14px rgba(18,54,101,0.22)",
    },

    message: {
      padding: "12px 14px",
      borderRadius: 9,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 1.6,
      marginTop: 4,
    },

    status: {
      textAlign: "center",
      padding: "18px 12px",
      color: COLORS.muted,
      fontSize: 14,
      lineHeight: 1.7,
    },

    footer: {
      textAlign: "center",
      color: "#dce8f7",
      fontSize: 12,
      marginTop: 26,
    },
  };

  return (
    <div className="reset-page" style={styles.shell}>
      <style>{`
        .reset-page * {
          box-sizing: border-box;
        }

        .reset-input:focus {
          border-color: #19477f !important;
          box-shadow: 0 0 0 3px rgba(25,71,127,0.12);
        }

        .reset-button {
          transition: all 0.2s ease;
        }

        .reset-button:hover {
          background: #19477f !important;
          transform: translateY(-1px);
        }

        @media (max-width: 600px) {
          .reset-page {
            padding: 24px 14px !important;
            background-attachment: scroll !important;
          }

          .reset-brand-title {
            font-size: 34px !important;
          }

          .reset-card {
            padding: 28px 20px !important;
          }

          .reset-heading {
            font-size: 23px !important;
          }
        }
      `}</style>

      <div style={styles.canvas}>
        {/* BluBus branding */}
        <div style={styles.brand}>
          <div style={styles.brandLabel}>
            WELCOME TO
          </div>

          <h1
            className="reset-brand-title"
            style={styles.brandTitle}
          >
            BluBus
          </h1>

          <div style={styles.brandSubtitle}>
            Your journey, our priority.
          </div>
        </div>

        {/* Reset password card */}
        <div
          className="reset-card"
          style={styles.card}
        >
          <h2
            className="reset-heading"
            style={styles.heading}
          >
            Reset Password
          </h2>

          <p style={styles.description}>
            Create a new password to secure
            your BluBus account.
          </p>

          {/* Existing token validation */}
          {valid === null && (
            <div style={styles.status}>
              Checking link…
            </div>
          )}

          {valid === false && (
            <div
              style={{
                ...styles.message,
                color: "#b91c1c",
                background: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              Invalid or expired link.
            </div>
          )}

          {/* Existing password reset form */}
          {valid === true && (
            <form
              onSubmit={handleSubmit}
              style={styles.form}
            >
              <label
                htmlFor="pw"
                style={styles.label}
              >
                New Password
              </label>

              <input
                id="pw"
                className="reset-input"
                type="password"
                value={pw}
                onChange={(e) =>
                  setPw(e.target.value)
                }
                style={styles.input}
                placeholder="Enter new password"
              />

              <label
                htmlFor="cpw"
                style={styles.label}
              >
                Confirm Password
              </label>

              <input
                id="cpw"
                className="reset-input"
                type="password"
                value={cpw}
                onChange={(e) =>
                  setCpw(e.target.value)
                }
                style={styles.input}
                placeholder="Confirm new password"
              />

              {/* Existing success/error messages */}
              {msg ? (
                <div
                  style={{
                    ...styles.message,
                    color: msg.includes("successful")
                      ? "#065f46"
                      : "#b91c1c",
                    background: msg.includes(
                      "successful"
                    )
                      ? "#f0fdf4"
                      : "#fef2f2",
                    border: msg.includes(
                      "successful"
                    )
                      ? "1px solid #bbf7d0"
                      : "1px solid #fecaca",
                  }}
                >
                  {msg}
                </div>
              ) : null}

              {/* Existing submit action */}
              <button
                type="submit"
                className="reset-button"
                style={styles.button}
              >
                Set New Password
              </button>
            </form>
          )}
        </div>

        <div style={styles.footer}>
          © BluBus · Travel made simple
        </div>
      </div>
    </div>
  );
}
