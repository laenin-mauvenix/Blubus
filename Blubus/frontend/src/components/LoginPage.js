
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import LoginBackground2 from '../assets/LoginBackground2.jpg';
import api from '../api/axios';

function LoginPage() {
  const [form, setForm] = useState({
    userIdOrEmail: '',
    agentId: '',
    password: ''
  });

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });

    return () => window.removeEventListener('resize', onResize);
  }, []);

  const navigate = useNavigate();
  const location = useLocation();

  const loginAs = (location.state?.loginAs || 'User').trim();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Existing login functionality and API call
  const handleLogin = async (e) => {
    e.preventDefault();

    const payload =
      loginAs === 'Agent'
        ? {
            loginType: 'Agent',
            agentId: form.agentId,
            password: form.password
          }
        : {
            loginType: 'User',
            userIdOrEmail: form.userIdOrEmail,
            password: form.password
          };

    try {
      const response = await api.post('/login', payload);

      sessionStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      );

      navigate('/book-ticket');
    } catch (err) {
      alert(err.response?.data?.message || 'Error during login');
    }
  };

  const idFieldName =
    loginAs === 'Agent' ? 'agentId' : 'userIdOrEmail';

  const idLabel =
    loginAs === 'Agent' ? 'Agent ID' : 'User ID or Email';

  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      background: '#f5f7fb',
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: '#14253d',
      boxSizing: 'border-box'
    },

    header: {
      height: 76,
      padding: isMobile ? '0 20px' : '0 7%',
      background: '#ffffff',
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

    // Same background as LoginSelect.js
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
      background: 'rgba(255,255,255,0.10)',
      borderRadius: 30,
      color: '#ffffff',
      fontSize: 12,
      fontWeight: 600
    },

    card: {
      width: '100%',
      padding: isMobile ? '30px 23px' : '42px 38px',
      background: '#ffffff',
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
      background: '#fbfcff',
      border: '1px solid #d6e0ec',
      borderRadius: 10,
      color: '#1b2d47',
      fontSize: 15,
      fontFamily: 'inherit',
      outlineColor: '#123B70',
      boxSizing: 'border-box'
    },

    forgotRow: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginTop: -3,
      marginBottom: 22
    },

    link: {
      color: '#123B70',
      textDecoration: 'none',
      fontSize: 13,
      fontWeight: 700
    },

    loginButton: {
      width: '100%',
      minHeight: 52,
      border: 0,
      borderRadius: 10,
      background: '#123B70',
      color: '#ffffff',
      fontSize: 15,
      fontWeight: 700,
      fontFamily: 'inherit',
      cursor: 'pointer',
      boxShadow: '0 8px 18px rgba(18,59,112,0.18)'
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
      background: 'transparent',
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

    otpRow: {
      textAlign: 'center',
      fontSize: 14,
      color: '#66768c',
      lineHeight: 1.7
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

      {/* Main background and content */}
      <main style={styles.main}>
        <div style={styles.layout}>

          {/* Left-side introduction */}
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

          {/* Login card */}
          <form
            onSubmit={handleLogin}
            style={styles.card}
          >

            <p style={styles.cardEyebrow}>
              {loginAs === 'Agent'
                ? 'Agent access'
                : 'Passenger access'}
            </p>

            <h2 style={styles.cardTitle}>
              {loginAs === 'Agent'
                ? 'Agent Login'
                : 'Welcome back'}
            </h2>

            <p style={styles.cardDescription}>
              {loginAs === 'Agent'
                ? 'Enter your agent credentials to continue.'
                : 'Enter your account details to sign in.'}
            </p>

            {/* User ID / Agent ID */}
            <div style={styles.fieldBlock}>
              <label
                htmlFor="blubus-login-id"
                style={styles.label}
              >
                {idLabel}
              </label>

              <input
                id="blubus-login-id"
                type="text"
                name={idFieldName}
                value={form[idFieldName]}
                onChange={handleChange}
                style={styles.input}
                autoComplete="username"
              />
            </div>

            {/* Password */}
            <div style={styles.fieldBlock}>
              <label
                htmlFor="blubus-login-password"
                style={styles.label}
              >
                Password
              </label>

              <input
                id="blubus-login-password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                style={styles.input}
                autoComplete="current-password"
              />
            </div>

            {/* Forgot Password */}
            <div style={styles.forgotRow}>
              <Link
                to="/forgot-password"
                style={styles.link}
              >
                Forgot password?
              </Link>
            </div>

            {/* Login */}
            <button
              type="submit"
              style={styles.loginButton}
            >
              Login
            </button>

            {/* Back */}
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

            {/* OTP Login */}
            <div style={styles.otpRow}>
              Prefer a mail one-time password?{' '}

              <Link
                to="/otp-login"
                state={{ loginAs: loginAs }}
                style={styles.link}
              >
                Login with OTP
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

export default LoginPage;
