// src/components/ForgotPasswordPage.js
import React, { useMemo, useState, useEffect } from 'react';
//import axios from 'axios';
import api from "../api/axios";
import { useNavigate } from 'react-router-dom';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 480 : false
  );
  const navigate = useNavigate();

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 480);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  //const API_BASE_URL = '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    setIsSuccess(false);
    if (!email) {
      setMsg('Please enter your email.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/password/forgot", { email });
      setMsg(data?.message || 'If the email exists, a reset link has been sent. Please check your inbox.');
      setIsSuccess(true);
    } catch (err) {
      const serverMsg = err?.response?.data?.message;
      if (err?.response?.status === 404) {
        setMsg(serverMsg || 'Email is not registered, please check.');
      } else {
        setMsg(serverMsg || 'Something went wrong. Please try again.');
      }
      setIsSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  // ===== Styles =====
  const styles = {
    shell: {
      minHeight: '100vh',
      background: '#dbeeff',
      padding: isMobile ? 12 : 24,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      overflowX: 'hidden',
      overflowY: 'auto',
      touchAction: 'auto'
    },
    canvas: {
      width: '100%',
      maxWidth: 500,
      margin: '8vh auto 0'
    },
    card: {

      border: '1px solid #e7eef6',
      borderRadius: 10,
      boxShadow: '0 6px 18px rgba(0,0,0,0.06)',
      padding: isMobile ? 16 : 24,
      display: 'grid',
      gap: 16
    },
    h3: {
      textAlign: 'center',
      marginBottom: 10,
      fontSize: isMobile ? 18 : 22,
      color: '#0b3a7a'
    },
    label: {
      fontWeight: 600,
      fontSize: isMobile ? 13 : 14
    },
    input: {
      width: '80%',
      margin: '0 auto',
      padding: isMobile ? '8px 10px' : '10px 12px',
      border: '1px solid #cbd5e1',
      borderRadius: 8,
      fontSize: isMobile ? 13.5 : 14.5,
      background: '#fff'
    },
    msg: {
      color: isSuccess ? '#065f46' : '#b91c1c',
      fontSize: isMobile ? 13 : 14,
      textAlign: 'center'
    },
    btnRow: {
      display: 'flex',
      justifyContent: 'center',
      gap: isMobile ? 8 : 12,
      marginTop: 6
    },
    btn: {
      background: '#0b73ff',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '8px 14px' : '9px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13 : 14
    },
    backBtn: {
      background: '#6c757d',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '8px 14px' : '9px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13 : 14
    }
  };

  return (
    <div style={styles.shell}>
      <div style={styles.canvas}>
        <div style={styles.card}>
          <h3 style={styles.h3}>Forgot Password</h3>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
            <label htmlFor="email" style={styles.label}>Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={styles.input}
              placeholder="you@example.com"
            />

            {msg ? <div style={styles.msg}>{msg}</div> : null}

            <div style={styles.btnRow}>
              <button type="submit" disabled={loading} style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
              <button type="button" onClick={() => navigate('/')} style={styles.backBtn}>
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
