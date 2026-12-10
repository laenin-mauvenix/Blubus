// src/components/LoginSelect.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginSelect() {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 480 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 480);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const styles = {
    shell: {
      minHeight: '100vh',
      backgroundColor: '#dbeeff',
      padding: isMobile ? 12 : 24,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      overflowX: 'hidden',
      overflowY: 'auto',
      touchAction: 'auto', // allow pinch zoom
    },
    canvas: {
      width: '100%',
      maxWidth: 500, // consistent with LoginPage
      margin: '8vh auto 0',
      textAlign: 'center',
    },
    btnRow: {
      display: 'flex',
      gap: isMobile ? 14 : 24,
      justifyContent: 'center',
      marginTop: isMobile ? 18 : 28,
      flexWrap: 'wrap',
    },
    btn: {
      padding: isMobile ? '8px 14px' : '9px 18px',
      border: 'none',
      background: '#1677ff',
      color: '#fff',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13.5 : 15,
      width: isMobile ? '40%' : 'auto', // narrower buttons on mobile
      minWidth: 110,
    },
    foot: {
      marginTop: isMobile ? 14 : 20,
      fontSize: isMobile ? 13 : 14,
    },
    link: {
      color: '#0b73ff',
      cursor: 'pointer',
      fontWeight: 500,
    },
  };

  return (
    <div style={styles.shell}>
      <div style={styles.canvas}>
        <h2 style={{ margin: 0, fontSize: isMobile ? 18 : 22 }}>
          Hello! Please choose login type
        </h2>

        <div style={styles.btnRow}>
          <button
            type="button"
            onClick={() => navigate('/login', { state: { loginAs: 'User' } })}
            style={styles.btn}
            aria-label="User Login"
          >
            User Login
          </button>

          <button
            type="button"
            onClick={() => navigate('/login', { state: { loginAs: 'Agent' } })}
            style={styles.btn}
            aria-label="Agent Login"
          >
            Agent Login
          </button>
        </div>

        <div style={styles.foot}>
          Don&apos;t have an account?{' '}
          <span
            onClick={() => navigate('/signup')}
            style={styles.link}
            role="link"
            tabIndex={0}
          >
            Sign up here
          </span>
        </div>
      </div>
    </div>
  );
}
