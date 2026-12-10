
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import LoginBackground2 from '../assets/LoginBackground2.jpg';
import api from '../api/axios';

function OtpLoginPage() {
  const navigate = useNavigate();
  
  const location = useLocation();

  const loginAs = (location.state?.loginAs || 'User').trim();

  // Existing OTP login states
  const [userIdOrEmail, setUserIdOrEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [verifiedIdentifier, setVerifiedIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Responsive layout
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined'
      ? window.innerWidth <= 768
      : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Reset OTP when user changes email or User ID
  const handleIdentifierChange = (e) => {
    setUserIdOrEmail(e.target.value);
    setOtp('');
    setOtpSent(false);
    setVerifiedIdentifier('');
    setMessage('');
    setError('');
  };

  // Send OTP to registered email address
  const handleSendOtp = async () => {
    const identifier = userIdOrEmail.trim();

    if (!identifier) {
      setError('Please enter your Email or Mobile Number.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post(
        '/login/email-otp/request',
        {
          identifier: identifier,
          role: loginAs
        }
      );

      setVerifiedIdentifier(identifier);
      setOtpSent(true);
      setOtp('');

      setMessage(
        response.data.message ||
          'OTP request completed.'
      );
    } catch (err) {
      setOtpSent(false);
      setVerifiedIdentifier('');

      setError(
        err.response?.data?.message ||
          'Unable to send OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP and log in
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!otpSent || !verifiedIdentifier) {
      setError('Please request an OTP first.');
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid six-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post(
        '/login/email-otp/verify',
        {
          identifier: verifiedIdentifier,
          otp,
          role: loginAs
        }
      );

      if (response.status === 200 && response.data.user) {
        sessionStorage.setItem(
          'user',
          JSON.stringify(response.data.user)
        );

        navigate('/book-ticket', { replace: true });
      } else if (response.data.next === 'signup') {
        setMessage(
          response.data.message ||
            'OTP verified. Please proceed to signup.'
        );
      } else {
        setError('OTP verification failed.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Invalid or expired OTP. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Professional page styling
  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      backgroundColor: '#f5f7fb',
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: '#14253d',
      boxSizing: 'border-box'
    },

    header: {
      height: 76,
      padding: isMobile ? '0 20px' : '0 7%',
      backgroundColor: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 2px 14px rgba(15,23,42,0.06)',
      position: 'relative',
      zIndex: 2,
      boxSizing: 'border-box'
    },

    brand: {
      fontSize: isMobile ? 26 : 30,
      fontWeight: 800,
      letterSpacing: '-1.2px',
      color: '#123B70'
    },

    headerTag: {
      fontSize: 13,
      fontWeight: 500,
      color: '#64748b'
    },

    main: {
      minHeight: 'calc(100vh - 76px)',
      boxSizing: 'border-box',
      backgroundImage: `
        linear-gradient(
          100deg,
          rgba(12, 37, 70, 0.97) 0%,
          rgba(17, 46, 80, 0.93) 50%,
          rgba(18, 48, 82, 0.83) 100%
        ),
        url(${LoginBackground2})
      `,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      display: 'flex',
      alignItems: 'center',
      padding: isMobile ? '44px 20px' : '64px 7%'
    },

    layout: {
      width: '100%',
      maxWidth: 1250,
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 440px',
      gap: isMobile ? 32 : 70,
      alignItems: 'center'
    },

    showcase: {
      color: '#ffffff',
      textAlign: isMobile ? 'center' : 'left'
    },

    eyebrow: {
      fontSize: 12,
      fontWeight: 800,
      letterSpacing: '2px',
      color: '#D4E3F5',
      textTransform: 'uppercase',
      marginBottom: 16
    },

    heading: {
      fontSize: isMobile ? 35 : 56,
      lineHeight: 1.13,
      letterSpacing: '-1.5px',
      fontWeight: 800,
      color: '#ffffff',
      margin: '0 0 20px'
    },

    description: {
      fontSize: isMobile ? 15 : 17,
      lineHeight: 1.8,
      color: '#e2e8f0',
      margin: isMobile ? '0 auto' : 0,
      maxWidth: 490
    },

    features: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: isMobile ? 'center' : 'flex-start',
      gap: 12,
      marginTop: 28
    },

    feature: {
      padding: '10px 14px',
      border: '1px solid rgba(255,255,255,0.25)',
      backgroundColor: 'rgba(255,255,255,0.10)',
      borderRadius: 30,
      color: '#ffffff',
      fontSize: 12,
      fontWeight: 600
    },

    card: {
      width: '100%',
      padding: isMobile ? '30px 23px' : '42px 38px',
      backgroundColor: '#ffffff',
      borderRadius: 22,
      boxShadow: '0 25px 70px rgba(0,0,0,0.23)',
      boxSizing: 'border-box'
    },

    cardEyebrow: {
      fontSize: 12,
      color: '#123B70',
      fontWeight: 800,
      letterSpacing: '1.5px',
      margin: '0 0 12px',
      textTransform: 'uppercase'
    },

    cardTitle: {
      fontSize: isMobile ? 26 : 30,
      lineHeight: 1.25,
      color: '#122b55',
      fontWeight: 800,
      letterSpacing: '-0.8px',
      margin: '0 0 12px'
    },

    cardDescription: {
      fontSize: 14,
      lineHeight: 1.7,
      color: '#64748b',
      margin: '0 0 28px'
    },

    fieldBlock: {
      marginBottom: 19
    },

    label: {
      display: 'block',
      marginBottom: 8,
      color: '#243d60',
      fontSize: 13,
      fontWeight: 700
    },

    input: {
      display: 'block',
      width: '100%',
      height: 50,
      padding: '0 14px',
      backgroundColor: '#fbfcff',
      border: '1px solid #d6e0ec',
      borderRadius: 10,
      color: '#1b2d47',
      fontSize: 15,
      fontFamily: 'inherit',
      outlineColor: '#123B70',
      boxSizing: 'border-box'
    },

    sendButton: {
      width: '100%',
      minHeight: 48,
      border: '1px solid #123B70',
      borderRadius: 10,
      backgroundColor: '#edf4fc',
      color: '#123B70',
      fontSize: 14,
      fontWeight: 700,
      fontFamily: 'inherit',
      cursor: 'pointer'
    },

    loginButton: {
      width: '100%',
      minHeight: 52,
      border: 0,
      borderRadius: 10,
      backgroundColor: '#123B70',
      color: '#ffffff',
      fontSize: 15,
      fontWeight: 700,
      fontFamily: 'inherit',
      cursor: 'pointer',
      boxShadow: '0 8px 18px rgba(18,59,112,0.18)'
    },

    disabledButton: {
      opacity: 0.55,
      cursor: 'not-allowed',
      boxShadow: 'none'
    },

    successMessage: {
      fontSize: 13,
      fontWeight: 600,
      lineHeight: 1.6,
      color: '#166534',
      backgroundColor: '#f0fdf4',
      border: '1px solid #bbf7d0',
      borderRadius: 9,
      padding: '11px 13px',
      margin: '16px 0'
    },

    errorMessage: {
      fontSize: 13,
      fontWeight: 600,
      lineHeight: 1.6,
      color: '#991b1b',
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: 9,
      padding: '11px 13px',
      margin: '16px 0'
    },

    secondaryRow: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 7,
      marginTop: 22,
      flexWrap: 'wrap',
      color: '#6b7b90',
      fontSize: 13
    },

    backButton: {
      backgroundColor: 'transparent',
      color: '#123B70',
      border: 0,
      padding: 0,
      fontFamily: 'inherit',
      fontSize: 13,
      fontWeight: 700,
      cursor: 'pointer'
    },

    divider: {
      border: 0,
      borderTop: '1px solid #e9eef5',
      margin: '23px 0 19px'
    },

    passwordRow: {
      textAlign: 'center',
      fontSize: 14,
      color: '#66768c',
      lineHeight: 1.7
    },

    link: {
      color: '#123B70',
      textDecoration: 'none',
      fontSize: 13,
      fontWeight: 700
    },

    footer: {
      marginTop: 25,
      fontSize: 12,
      color: '#9aa7b8',
      textAlign: 'center'
    }
  };

  return (
    <div style={styles.page}>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.brand}>
          BluBus
        </div>

        {!isMobile && (
          <span style={styles.headerTag}>
            Your journey, our priority
          </span>
        )}
      </header>

      {/* Main background */}
      <main style={styles.main}>
        <div style={styles.layout}>

          {/* Left introduction section */}
          <section style={styles.showcase}>

            <div style={styles.eyebrow}>
              WELCOME TO BLUBUS
            </div>

            <h1 style={styles.heading}>
              Travel comfortably.
              <br />
              Book confidently.
            </h1>

            <p style={styles.description}>
              Sign in to continue your journey.
              Your next bus trip is just a few
              steps away.
            </p>

            <div style={styles.features}>
              <span style={styles.feature}>
                ✓ Easy Booking
              </span>

              <span style={styles.feature}>
                ✓ Comfortable Travel
              </span>

              <span style={styles.feature}>
                ✓ Simple Experience
              </span>
            </div>

          </section>

          {/* OTP login card */}
          <form
            onSubmit={handleLogin}
            style={styles.card}
          >

            <p style={styles.cardEyebrow}>
              PASSENGER ACCESS
            </p>

            <h2 style={styles.cardTitle}>
              Login with OTP
            </h2>

            <p style={styles.cardDescription}>
              Enter your registered Email or Mobile Number
              to receive a one-time password.
            </p>

            {/* User ID or Email */}
            <div style={styles.fieldBlock}>
              <label
                htmlFor="userIdOrEmail"
                style={styles.label}
              >
                Email or Mobile Number
              </label>

              <input
                id="userIdOrEmail"
                type="text"
                value={userIdOrEmail}
                onChange={handleIdentifierChange}
                style={styles.input}
                autoComplete="username"
                placeholder="Enter Email or Mobile Number"
                disabled={loading}
                required
              />
            </div>

            {/* Send OTP */}
            <div style={styles.fieldBlock}>
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading || !userIdOrEmail.trim()}
                style={{
                  ...styles.sendButton,
                  ...(loading || !userIdOrEmail.trim()
                    ? styles.disabledButton
                    : {})
                }}
              >
                {loading ? 'Please wait...' : 'Send OTP'}
              </button>
            </div>

            {/* Success message */}
            {message && (
              <p
                role="status"
                style={styles.successMessage}
              >
                {message}
              </p>
            )}

            {/* OTP field */}
            <div style={styles.fieldBlock}>
              <label
                htmlFor="otp"
                style={styles.label}
              >
                Enter OTP
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(
                    e.target.value.replace(/\D/g, '')
                  );
                  setError('');
                }}
                style={styles.input}
                placeholder="Enter six-digit OTP"
                autoComplete="one-time-code"
                disabled={!otpSent || loading}
                required
              />
            </div>

            {/* Error message */}
            {error && (
              <p
                role="alert"
                style={styles.errorMessage}
              >
                {error}
              </p>
            )}

            {/* Login */}
            <button
              type="submit"
              disabled={
                loading ||
                !otpSent ||
                otp.length !== 6
              }
              style={{
                ...styles.loginButton,
                ...(loading || !otpSent || otp.length !== 6
                  ? styles.disabledButton
                  : {})
              }}
            >
              Login
            </button>

            {/* Back navigation */}
            <div style={styles.secondaryRow}>
              <span>
                Want to choose another login type?
              </span>

              <button
                type="button"
                style={styles.backButton}
                onClick={() => navigate('/')}
              >
                Back
              </button>
            </div>

            <hr style={styles.divider} />

            {/* Password Login */}
            <div style={styles.passwordRow}>
              Prefer using your password?{' '}

              <Link
                to="/login"
                style={styles.link}
              >
                Password Login
              </Link>
            </div>

            <div style={styles.footer}>
              © BluBus · Travel made simple
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

export default OtpLoginPage;
