
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginBackground2 from '../assets/LoginBackground2.jpg';

export default function LoginSelect() {
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });

    return () => window.removeEventListener('resize', onResize);
  }, []);

  const styles = {
    page: {
      minHeight: '100vh',
      width: '100%',
      boxSizing: 'border-box',
      background: '#f5f7fb',
      fontFamily: "'Segoe UI', Arial, sans-serif",
      color: '#14213d'
    },

    header: {
      height: 76,
      padding: isMobile ? '0 20px' : '0 7%',
      background: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 2px 14px rgba(15, 23, 42, 0.06)',
      position: 'relative',
      zIndex: 2
    },

    brand: {
  fontSize: isMobile ? 26 : 30,
  fontWeight: 800,
  letterSpacing: '-1.2px',
  color: '#123B70'
},

    brandAccent: {
      color: '#ed625e'
    },

    headerText: {
      fontSize: 13,
      color: '#64748b',
      fontWeight: 500
    },

    hero: {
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

    intro: {
      color: '#ffffff',
      textAlign: isMobile ? 'center' : 'left'
    },

    eyebrow: {
  color: '#D4E3F5',
  fontWeight: 700,
  fontSize: 12,
  letterSpacing: 2,
  textTransform: 'uppercase',
  marginBottom: 16
},

    heading: {
      fontSize: isMobile ? 35 : 56,
      fontWeight: 800,
      lineHeight: 1.13,
      letterSpacing: '-1.5px',
      margin: '0 0 20px'
    },

    headingAccent: {
      color: '#ffffff'
    },

    description: {
      color: '#e2e8f0',
      fontSize: isMobile ? 15 : 17,
      lineHeight: 1.8,
      maxWidth: 490,
      margin: isMobile ? '0 auto' : 0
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
      background: '#ffffff',
      borderRadius: 22,
      padding: isMobile ? '30px 23px' : '42px 38px',
      boxShadow: '0 25px 70px rgba(0, 0, 0, 0.23)',
      width: '100%',
      boxSizing: 'border-box'
    },

    cardEyebrow: {
  color: '#123B70',
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: 1.5,
  textTransform: 'uppercase',
  margin: '0 0 12px'
},

    cardTitle: {
      fontSize: isMobile ? 26 : 30,
      fontWeight: 800,
      color: '#122b55',
      letterSpacing: '-0.8px',
      margin: '0 0 12px'
    },

    cardDescription: {
      fontSize: 14,
      color: '#64748b',
      lineHeight: 1.7,
      margin: '0 0 28px'
    },

    option: {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 16,
  width: '100%',
  textAlign: 'left',
  background: '#FFFFFF',
  border: '1px solid #DCE5EF',
  borderRadius: 12,
  padding: '18px 16px',
  marginBottom: 14,
  cursor: 'pointer',
  fontFamily: 'inherit',
  transition: 'background 0.2s, border-color 0.2s'
},

    optionIcon: {
  width: 46,
  height: 46,
  borderRadius: 12,
  background: '#EDF3FA',
  color: '#123B70',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 22,
  flexShrink: 0
},

    optionContent: {
      flex: 1,
      minWidth: 0
    },

    optionTitle: {
  fontSize: 16,
  fontWeight: 700,
  color: '#17375D',
  marginBottom: 5
},

    optionSubtitle: {
  fontSize: 12,
  color: '#718096',
  lineHeight: 1.5
},

    arrow: {
  fontSize: 22,
  fontWeight: 700,
  color: '#123B70'
},

    divider: {
      height: 1,
      background: '#e8edf4',
      margin: '24px 0 20px'
    },

    signup: {
      textAlign: 'center',
      fontSize: 14,
      color: '#64748b',
      lineHeight: 1.7
    },

    signupLink: {
  border: 'none',
  background: 'transparent',
  padding: 0,
  color: '#123B70',
  fontWeight: 800,
  fontSize: 14,
  textDecoration: 'underline',
  cursor: 'pointer',
  fontFamily: 'inherit'
},

    footerNote: {
      textAlign: 'center',
      color: '#94a3b8',
      fontSize: 12,
      marginTop: 24
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.brand}>BluBus</div>

        {!isMobile && (
          <div style={styles.headerText}>
            Your journey, our priority
          </div>
        )}
      </header>

      <main style={styles.hero}>
        <div style={styles.layout}>
          <section style={styles.intro}>
            <div style={styles.eyebrow}>
              Welcome to BluBus
            </div>

            <h1 style={styles.heading}>
              Your next journey
              <br />
              <span style={styles.headingAccent}>
                starts here.
              </span>
            </h1>

            <p style={styles.description}>
              A better way to travel. Plan your journey,
              book your bus tickets, and enjoy a smooth
              travel experience with BluBus.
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

          <section style={styles.card}>
            <p style={styles.cardEyebrow}>
              Get Started
            </p>

            <h2 style={styles.cardTitle}>
              Welcome aboard!
            </h2>

            <p style={styles.cardDescription}>
              Select how you would like to sign in
              to your BluBus account.
            </p>

            <button
              type="button"
              aria-label="User Login"
              onClick={() =>
                navigate('/login', {
                  state: { loginAs: 'User' }
                })
              }
              style={styles.option}
              onMouseEnter={(e) => {
  e.currentTarget.style.background = '#F5F9FE';
  e.currentTarget.style.borderColor = '#A6BDD8';
}}
onMouseLeave={(e) => {
  e.currentTarget.style.background = '#FFFFFF';
  e.currentTarget.style.borderColor = '#DCE5EF';
}}
            >
              <span style={styles.optionIcon} aria-hidden="true">
                👤
              </span>

              <span style={styles.optionContent}>
                <div style={styles.optionTitle}>
                  User Login
                </div>
                <div style={styles.optionSubtitle}>
                  Book tickets and manage your journeys
                </div>
              </span>

              <span style={styles.arrow} aria-hidden="true">
                →
              </span>
            </button>

            <button
              type="button"
              aria-label="Agent Login"
              onClick={() =>
                navigate('/login', {
                  state: { loginAs: 'Agent' }
                })
              }
              style={styles.option}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f3f7ff';
                e.currentTarget.style.borderColor = '#93b4eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.borderColor = '#dce4f0';
              }}
            >
              <span style={styles.optionIcon} aria-hidden="true">
                💼
              </span>

              <span style={styles.optionContent}>
                <div style={styles.optionTitle}>
                  Agent Login
                </div>
                <div style={styles.optionSubtitle}>
                  Access your agent booking account
                </div>
              </span>

              <span style={styles.arrow} aria-hidden="true">
                →
              </span>
            </button>

            <div style={styles.divider} />

            <div style={styles.signup}>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => navigate('/signup')}
                style={styles.signupLink}
              >
                Sign up here
              </button>
            </div>

            <div style={styles.footerNote}>
              © BluBus · Travel made simple
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
