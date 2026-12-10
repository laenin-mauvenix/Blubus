
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import loginBus from '../assets/loginBus.jpg';
import api from '../api/axios';

function OtpLoginPage() {
  const navigate = useNavigate();

  const [userIdOrEmail, setUserIdOrEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [verifiedIdentifier, setVerifiedIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [isMobile, setIsMobile] = useState(
    window.innerWidth <= 480
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 480);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleIdentifierChange = (e) => {
    setUserIdOrEmail(e.target.value);
    setOtp('');
    setOtpSent(false);
    setVerifiedIdentifier('');
    setMessage('');
    setError('');
  };

  // Send OTP to the registered email address.
  const handleSendOtp = async () => {
    const identifier = userIdOrEmail.trim();

    if (!identifier) {
      setError('Please enter your User ID or Email.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post('/login/email-otp/request', {
  email: identifier
});

      setVerifiedIdentifier(identifier);
      setOtpSent(true);
      setOtp('');
      setMessage(
        response.data.message ||
        'OTP sent to your registered email address.'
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

  // Verify OTP before allowing login.
  
  // Verify OTP before allowing login.
  
  // Verify OTP before allowing login.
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
          email: verifiedIdentifier,
          otp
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



  const styles = {
    shell: {
      minHeight: '100vh',
      backgroundColor: '#ed6a66',
      padding: isMobile ? 12 : 24,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      alignItems: 'center',
      boxSizing: 'border-box'
    },
    img: {
      width: isMobile ? '35%' : '15%',
      maxWidth: 180,
      height: 'auto'
    },
    formWrap: {
      width: '100%',
      maxWidth: 500,
      marginTop: '6vh'
    },
    title: {
      textAlign: 'center',
      marginBottom: isMobile ? 10 : 16,
      fontSize: isMobile ? 18 : 22,
      color: '#00239C'
    },
    fieldBlock: {
      marginBottom: isMobile ? 10 : 14,
      textAlign: 'center'
    },
    label: {
      display: 'block',
      margin: '0 auto 6px',
      width: '80%',
      fontWeight: 600,
      fontSize: isMobile ? 12.5 : 14,
      color: '#1f2937',
      textAlign: 'left'
    },
    input: {
      width: '80%',
      padding: isMobile ? '8px 10px' : '10px 12px',
      border: '1px solid #9ca3af',
      borderRadius: 8,
      fontSize: isMobile ? 13.5 : 15,
      backgroundColor: '#fff',
      boxSizing: 'border-box'
    },
    actionRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: isMobile ? 8 : 12,
      marginTop: isMobile ? 8 : 12
    },
    btn: {
      backgroundColor: '#00239C',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '7px 12px' : '8px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13 : 14
    },
    disabledBtn: {
      opacity: 0.6,
      cursor: 'not-allowed'
    },
    passwordLink: {
      fontSize: isMobile ? 12.5 : 13.5,
      textDecoration: 'none',
      color: '#1f2937',
      borderBottom: '1px dashed #6b7280',
      whiteSpace: 'nowrap'
    },
    successMessage: {
      textAlign: 'center',
      color: '#14532d',
      fontWeight: 600,
      fontSize: 14,
      marginBottom: 12
    },
    errorMessage: {
      textAlign: 'center',
      color: '#7f1d1d',
      fontWeight: 600,
      fontSize: 14,
      marginBottom: 12
    }
  };

  return (
    <div style={styles.shell}>
      <img
        src={loginBus}
        alt="BluBus"
        style={styles.img}
      />

      <form
        onSubmit={handleLogin}
        style={styles.formWrap}
      >
        <h2 style={styles.title}>
          Login with Email OTP
        </h2>

        <div style={styles.fieldBlock}>
          <label
            htmlFor="userIdOrEmail"
            style={styles.label}
          >
            Email
          </label>

          <input
            id="userIdOrEmail"
            type="text"
            value={userIdOrEmail}
            onChange={handleIdentifierChange}
            style={styles.input}
            autoComplete="username"
            placeholder="Enter User ID or Email"
            disabled={loading}
            required
          />
        </div>

        <div style={styles.actionRow}>
          <button
            type="button"
            onClick={handleSendOtp}
            disabled={loading || !userIdOrEmail.trim()}
            style={{
              ...styles.btn,
              ...(loading ? styles.disabledBtn : {})
            }}
          >
            {loading ? 'Please wait...' : 'Send OTP'}
          </button>
        </div>

        {message && (
          <p role="status" style={styles.successMessage}>
            {message}
          </p>
        )}

        <div
          style={{
            ...styles.fieldBlock,
            marginTop: 18
          }}
        >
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
              setOtp(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            style={styles.input}
            placeholder="Enter six-digit OTP"
            autoComplete="one-time-code"
            disabled={!otpSent || loading}
            required
          />
        </div>

        {error && (
          <p role="alert" style={styles.errorMessage}>
            {error}
          </p>
        )}

        <div style={styles.actionRow}>
          <button
            type="submit"
            disabled={loading || !otpSent || otp.length !== 6}
            style={{
              ...styles.btn,
              ...(
                loading || !otpSent || otp.length !== 6
                  ? styles.disabledBtn
                  : {}
              )
            }}
          >
            Login
          </button>

          <button
            type="button"
            style={styles.btn}
            onClick={() => navigate('/')}
          >
            Back
          </button>

          <Link
            to="/login"
            style={styles.passwordLink}
          >
            Password Login?
          </Link>
        </div>
      </form>
    </div>
  );
}

export default OtpLoginPage;
