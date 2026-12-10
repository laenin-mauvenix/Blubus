// src/components/ResetPasswordPage.js
import React, { useEffect, useMemo, useState } from 'react';
//import axios from 'axios';
import api from "../api/axios";
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [valid, setValid] = useState(null); // null = checking, true/false = result
  const [pw, setPw] = useState('');
  const [cpw, setCpw] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  
  //const API_BASE_URL = useMemo(() => `http://${window.location.hostname}:5000`, []);
  //const API_BASE_URL = '';
  
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await api.get("/password/validate", { params: { token } });
        if (mounted) setValid(Boolean(data.valid));
      } catch {
        if (mounted) setValid(false);
      }
    })();
    return () => { mounted = false; };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!pw || pw.length < 6) return setMsg('Password must be at least 6 characters.');
    if (pw !== cpw) return setMsg('Passwords do not match.');

    try {
      const { data } = await api.post("/password/reset", { token, newPassword: pw });
      setMsg(data.message || 'Password reset successful.');
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Reset failed';
      setMsg(m);
    }
  };

  // Layout only
  const CANVAS_WIDTH = 840;
  const shell = {
    minHeight: '100vh',
    background: '#f0f9ff',
    padding: 24,
    overflowX: 'auto',
    overflowY: 'auto',
    touchAction: 'auto',
  };
  const canvas = { width: CANVAS_WIDTH, margin: '0 auto' };
  const card = {
    width: 480,
    margin: '0 auto',
    background: '#fff',
    padding: 24,
    borderRadius: 8,
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
    border: '1px solid #e7eef6',
  };
  const input = { padding: 10, border: '1px solid #cbd5e1', borderRadius: 8, width: '100%' };
  const btn = { background: '#0b73ff', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 6, cursor: 'pointer' };

  return (
    <div style={shell}>
      <div style={canvas}>
        <div style={card}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>Reset Password</h3>

          {valid === null && <div>Checking link…</div>}
          {valid === false && <div>Invalid or expired link.</div>}

          {valid === true && (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
              <label htmlFor="pw" style={{ fontWeight: 600 }}>New Password</label>
              <input id="pw" type="password" value={pw} onChange={e => setPw(e.target.value)} style={input} />

              <label htmlFor="cpw" style={{ fontWeight: 600 }}>Confirm Password</label>
              <input id="cpw" type="password" value={cpw} onChange={e => setCpw(e.target.value)} style={input} />

              {msg ? (
                <div style={{ color: msg.includes('successful') ? '#065f46' : '#b91c1c' }}>
                  {msg}
                </div>
              ) : null}

              <button type="submit" style={btn}>Set new password</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
