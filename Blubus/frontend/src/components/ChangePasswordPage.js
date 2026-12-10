// src/components/ChangePasswordPage.js
import React, { useEffect, useMemo, useState } from 'react';
//import axios from 'axios';
import api from "../api/axios";
import { useNavigate } from 'react-router-dom';

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  
  //const API_BASE_URL = useMemo(() => `http://${window.location.hostname}:5000`, []);
  //const API_BASE_URL = '';

  // Prefill email from session
  const sessionEmail = (() => {
    try {
      const raw = sessionStorage.getItem('user');
      if (!raw) return '';
      const obj = JSON.parse(raw);
      return obj?.email || obj?.email_id || '';
    } catch { return ''; }
  })();

  // Steps: 1=enter email (fallback), 2=OTP, 3=new password
  const [step, setStep] = useState(sessionEmail ? 2 : 1);
  const [email, setEmail] = useState(sessionEmail || '');
  const [otp, setOtp] = useState('');
  const [changeToken, setChangeToken] = useState('');
  const [pw, setPw] = useState('');
  const [cpw, setCpw] = useState('');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  // ===== Layout (match other pages) =====
  const CANVAS_WIDTH = 840;
  const shell = {
    minHeight: '100vh',
    background: '#f2f4f8',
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
  const buttonsRow = { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 8 };
  const emailBadge = {
    background: '#f1f5f9',
    border: '1px solid #cbd5e1',
    borderRadius: 8,
    padding: '10px 12px',
    fontWeight: 600,
  };

  const onSendOtp = async (e) => {
    e.preventDefault();
    setMsg(''); setOk(false);
    if (!email) return setMsg('Email not available. Please enter your email.');
    setLoading(true);
    try {
      const { data } = await api.post("/change-password/otp/request", { email });
      setMsg(data?.message || 'OTP sent.'); setOk(true);
      setStep(2);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed to send OTP';
      setMsg(m); setOk(false);
      if (err.response?.status === 404 && sessionEmail) setStep(1);
    } finally { setLoading(false); }
  };

  const onVerifyOtp = async (e) => {
    e.preventDefault();
    setMsg(''); setOk(false);
    if (!otp) return setMsg('Please enter the OTP.');
    setLoading(true);
    try {
      const { data } = await api.post("/change-password/otp/verify", { email, otp });
      setMsg(data?.message || 'OTP verified.'); setOk(true);
      setChangeToken(data?.changeSessionToken || '');
      setStep(3);
    } catch (err) {
      const m = err.response?.data?.message || 'OTP verification failed';
      setMsg(m); setOk(false);
    } finally { setLoading(false); }
  };

  const onComplete = async (e) => {
    e.preventDefault();
    setMsg(''); setOk(false);
    if (!pw || pw.length < 6) return setMsg('Password must be at least 6 characters.');
    if (pw !== cpw) return setMsg('Passwords do not match.');
    setLoading(true);
    try {
      const { data } = await api.post("/change-password/complete", {
        changeSessionToken: changeToken, newPassword: pw
      });
      setMsg(data?.message || 'Password changed successfully.'); setOk(true);
      setTimeout(() => navigate('/'), 1200);
    } catch (err) {
      const m = err.response?.data?.message || 'Failed to change password';
      setMsg(m); setOk(false);
      if (m.toLowerCase().includes('session expired')) {
        setStep(sessionEmail ? 2 : 1);
        setOtp(''); setPw(''); setCpw(''); setChangeToken('');
      }
    } finally { setLoading(false); }
  };

  return (
    <div style={shell}>
      <div style={canvas}>
        <div style={card}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>Change Password</h3>

          {/* STEP 1: Ask Email (only if no session email) */}
          {step === 1 && !sessionEmail && (
            <form onSubmit={(e)=>{ e.preventDefault(); onSendOtp(e); }} style={{ display: 'grid', gap: 12 }}>
              <label htmlFor="email" style={{ fontWeight: 600 }}>Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e=>setEmail(e.target.value)}
                style={input}
                placeholder="you@example.com"
              />
              {msg ? <div style={{ color: ok ? '#065f46' : '#b91c1c' }}>{msg}</div> : null}
              <div style={buttonsRow}>
                <button type="submit" disabled={loading} style={{ ...btn, opacity: loading?0.7:1 }}>
                  {loading ? 'Sending…' : 'Send OTP'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: OTP */}
          {step === 2 && (
            <form onSubmit={onVerifyOtp} style={{ display: 'grid', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Email</div>
                <div style={emailBadge}>{email}</div>
              </div>

              {sessionEmail && (
                <div style={buttonsRow}>
                  <button type="button" disabled={loading} onClick={onSendOtp} style={{ ...btn, opacity: loading?0.7:1 }}>
                    {loading ? 'Sending…' : 'Send OTP'}
                  </button>
                </div>
              )}

              <label htmlFor="otp" style={{ fontWeight: 600, marginTop: 6 }}>Enter OTP</label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={e=>setOtp(e.target.value)}
                style={input}
                placeholder="6-digit code"
              />
              {msg ? <div style={{ color: ok ? '#065f46' : '#b91c1c' }}>{msg}</div> : null}

              <div style={buttonsRow}>
                <button type="submit" disabled={loading} style={{ ...btn, opacity: loading?0.7:1 }}>
                  {loading ? 'Verifying…' : 'Verify OTP'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: New password */}
          {step === 3 && (
            <form onSubmit={onComplete} style={{ display: 'grid', gap: 12 }}>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Email</div>
                <div style={emailBadge}>{email}</div>
              </div>

              <label htmlFor="pw" style={{ fontWeight: 600 }}>New Password</label>
              <input id="pw" type="password" value={pw} onChange={e=>setPw(e.target.value)} style={input} />

              <label htmlFor="cpw" style={{ fontWeight: 600 }}>Confirm New Password</label>
              <input id="cpw" type="password" value={cpw} onChange={e=>setCpw(e.target.value)} style={input} />

              {msg ? <div style={{ color: ok ? '#065f46' : '#b91c1c' }}>{msg}</div> : null}

              <div style={buttonsRow}>
                <button type="submit" disabled={loading} style={{ ...btn, opacity: loading?0.7:1 }}>
                  {loading ? 'Changing…' : 'Change Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
