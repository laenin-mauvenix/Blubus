// src/components/LoginPage.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

function LoginPage() {
  const [form, setForm] = useState({ userIdOrEmail: '', agentId: '', password: '' });
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 480 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 480);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const navigate = useNavigate();
  const location = useLocation();
  const loginAs = (location.state?.loginAs || 'User').trim();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    const payload =
      loginAs === 'Agent'
        ? { loginType: 'Agent', agentId: form.agentId, password: form.password }
        : { loginType: 'User', userIdOrEmail: form.userIdOrEmail, password: form.password };

    try {
      const response = await api.post("/login", payload);
      sessionStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/book-ticket');
    } catch (err) {
      alert(err.response?.data?.message || 'Error during login');
    }
  };

  const idFieldName = loginAs === 'Agent' ? 'agentId' : 'userIdOrEmail';
  const idLabel = loginAs === 'Agent' ? 'Agent ID' : 'User ID or Email';

  // ===== Styles =====
  const styles = {
    shell: {
      minHeight: '100vh',
      backgroundColor: '#dbeeff',
      padding: isMobile ? 12 : 24,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start'
    },
    formWrap: {
      width: '100%',
      maxWidth: 500, // slightly increased form width
      marginTop: '6vh'
    },
    title: {
      textAlign: 'center',
      marginBottom: isMobile ? 10 : 16,
      fontSize: isMobile ? 18 : 22,
      color: '#0b3a7a'
    },
    fieldBlock: { marginBottom: isMobile ? 10 : 14, textAlign: 'center' },
    label: {
      display: 'block',
      marginBottom: 6,
      fontWeight: 600,
      fontSize: isMobile ? 12.5 : 14,
      color: '#1f2937',
      textAlign: 'left',
      width: '80%',   // label width same as input (aligned neatly)
      margin: '0 auto'
    },
    input: {
      width: '80%',   // <-- increased from 50% to 80%
      padding: isMobile ? '8px 10px' : '10px 12px',
      border: '1px solid #9ca3af',
      borderRadius: 8,
      fontSize: isMobile ? 13.5 : 15,
      background: '#fff'
    },
    actionRow: {
      display: 'flex',
      alignItems: 'center',
      gap: isMobile ? 8 : 12,
      marginTop: isMobile ? 8 : 12,
      justifyContent: 'center'
    },
    btn: {
      backgroundColor: '#0b73ff',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '7px 12px' : '8px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13 : 14
    },
    forgot: {
      fontSize: isMobile ? 12.5 : 13.5,
      textDecoration: 'none',
      color: '#1f2937',
      borderBottom: '1px dashed #6b7280',
      whiteSpace: 'nowrap'
    }
  };

  return (
    <div style={styles.shell}>
      <form onSubmit={handleLogin} style={styles.formWrap}>
        <h2 style={styles.title}>
          {loginAs === 'Agent' ? 'Enter Agent ID and Password' : 'Enter User ID and Password'}
        </h2>

        <div style={styles.fieldBlock}>
          <label style={styles.label}>{idLabel}</label>
          <input
            type="text"
            name={idFieldName}
            value={form[idFieldName]}
            onChange={handleChange}
            style={styles.input}
            autoComplete="username"
          />
        </div>

        <div style={styles.fieldBlock}>
          <label style={styles.label}>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            style={styles.input}
            autoComplete="current-password"
          />
        </div>

        <div style={styles.actionRow}>
          <button type="submit" style={styles.btn}>Login</button>
          <button type="button" style={styles.btn} onClick={() => navigate('/')}>Back</button>
          <Link to="/forgot-password" style={styles.forgot}>Forgot password?</Link>
        </div>
      </form>
    </div>
  );
}

export default LoginPage;
