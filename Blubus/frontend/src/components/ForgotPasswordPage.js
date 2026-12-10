
import React, { useMemo, useState, useEffect } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined"
      ? window.innerWidth <= 480
      : false
  );

  const navigate = useNavigate();

  useEffect(() => {
    const onResize = () =>
      setIsMobile(window.innerWidth <= 480);

    window.addEventListener("resize", onResize, {
      passive: true,
    });

    return () =>
      window.removeEventListener("resize", onResize);
  }, []);

  // Existing API functionality - unchanged
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMsg("");
    setIsSuccess(false);

    if (!email) {
      setMsg("Please enter your email.");
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post(
        "/password/forgot",
        { email }
      );

      setMsg(
        data?.message ||
          "If the email exists, a reset link has been sent. Please check your inbox."
      );

      setIsSuccess(true);
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message;

      if (err?.response?.status === 404) {
        setMsg(
          serverMsg ||
            "Email is not registered, please check."
        );
      } else {
        setMsg(
          serverMsg ||
            "Something went wrong. Please try again."
        );
      }

      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    shell: {
      minHeight: "100vh",
      width: "100%",
      padding: isMobile ? "24px 14px" : "40px 24px",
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
      backgroundAttachment: isMobile
        ? "scroll"
        : "fixed",
      overflowX: "hidden",
      overflowY: "auto",
      touchAction: "auto",
      boxSizing: "border-box",
      fontFamily: "'Segoe UI', Arial, sans-serif",
    },

    canvas: {
      width: "100%",
      maxWidth: 470,
      margin: "0 auto",
    },

    brand: {
      textAlign: "center",
      marginBottom: 26,
    },

    brandLabel: {
      fontSize: 13,
      fontWeight: 800,
      letterSpacing: "3px",
      color: "#c8dff8",
      marginBottom: 10,
    },

    brandTitle: {
      color: COLORS.white,
      fontSize: isMobile ? 34 : 42,
      fontWeight: 800,
      margin: 0,
      letterSpacing: "-1px",
    },

    brandSubtitle: {
      color: "#e0eaf5",
      fontSize: 14,
      marginTop: 10,
      lineHeight: 1.6,
    },

    card: {
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 18,
      boxShadow:
        "0 18px 45px rgba(0,0,0,0.22)",
      padding: isMobile ? "28px 20px" : "38px 36px",
    },

    heading: {
      color: COLORS.navy,
      textAlign: "center",
      fontSize: isMobile ? 23 : 27,
      fontWeight: 800,
      margin: "0 0 10px",
      letterSpacing: "-0.5px",
    },

    description: {
      textAlign: "center",
      fontSize: 13.5,
      color: COLORS.muted,
      lineHeight: 1.7,
      margin: "0 0 28px",
    },

    form: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
    },

    label: {
      color: COLORS.dark,
      fontSize: 13,
      fontWeight: 700,
      marginBottom: 2,
    },

    input: {
      width: "100%",
      padding: "13px 15px",
      border: `1px solid ${COLORS.border}`,
      borderRadius: 9,
      fontSize: 14,
      color: COLORS.dark,
      background: "#ffffff",
      outline: "none",
      boxSizing: "border-box",
    },

    msg: {
      color: isSuccess ? "#166534" : "#b91c1c",
      background: isSuccess
        ? "#f0fdf4"
        : "#fef2f2",
      border: isSuccess
        ? "1px solid #bbf7d0"
        : "1px solid #fecaca",
      padding: "12px 14px",
      borderRadius: 9,
      fontSize: 13,
      lineHeight: 1.6,
      textAlign: "center",
      marginTop: 4,
    },

    btnRow: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
      marginTop: 12,
    },

    btn: {
      width: "100%",
      background: COLORS.navy,
      color: COLORS.white,
      border: "none",
      padding: "13px 18px",
      borderRadius: 9,
      cursor: loading ? "not-allowed" : "pointer",
      fontSize: 14,
      fontWeight: 700,
      opacity: loading ? 0.7 : 1,
      boxShadow:
        "0 5px 14px rgba(18,54,101,0.22)",
    },

    backBtn: {
      width: "100%",
      background: "#f3f7fc",
      color: COLORS.navy,
      border: `1px solid ${COLORS.border}`,
      padding: "12px 18px",
      borderRadius: 9,
      cursor: "pointer",
      fontSize: 14,
      fontWeight: 700,
    },

    footer: {
      textAlign: "center",
      color: "#dce8f7",
      fontSize: 12,
      marginTop: 26,
    },
  };

  return (
    <div style={styles.shell} className="forgot-page">
      <style>{`
        .forgot-page * {
          box-sizing: border-box;
        }

        .forgot-input:focus {
          border-color: #19477f !important;
          box-shadow: 0 0 0 3px rgba(25,71,127,0.12);
        }

        .forgot-submit:hover:not(:disabled) {
          background: #19477f !important;
          transform: translateY(-1px);
        }

        .forgot-back:hover {
          background: #e7eef8 !important;
        }

        .forgot-submit,
        .forgot-back {
          transition: all 0.2s ease;
        }
      `}</style>

      <div style={styles.canvas}>
        {/* BluBus branding */}
        <div style={styles.brand}>
          <div style={styles.brandLabel}>
            WELCOME TO
          </div>

          <h1 style={styles.brandTitle}>
            BluBus
          </h1>

          <div style={styles.brandSubtitle}>
            Your journey, our priority.
          </div>
        </div>

        {/* Forgot password card */}
        <div style={styles.card}>
          <h2 style={styles.heading}>
            Forgot Password?
          </h2>

          <p style={styles.description}>
            Enter your registered email address
            and we'll send you a link to reset
            your password.
          </p>

          <form
            onSubmit={handleSubmit}
            style={styles.form}
          >
            <label
              htmlFor="email"
              style={styles.label}
            >
              Email Address
            </label>

            <input
              id="email"
              className="forgot-input"
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              style={styles.input}
              placeholder="you@example.com"
            />

            {/* Existing success/error message */}
            {msg ? (
              <div style={styles.msg}>
                {msg}
              </div>
            ) : null}

            <div style={styles.btnRow}>
              {/* Existing submit action */}
              <button
                type="submit"
                disabled={loading}
                className="forgot-submit"
                style={styles.btn}
              >
                {loading
                  ? "Sending…"
                  : "Send Reset Link"}
              </button>

              {/* Existing navigation */}
              <button
                type="button"
                className="forgot-back"
                onClick={() => navigate("/")}
                style={styles.backBtn}
              >
                Back to Login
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
