import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";
import SignUpBus from '../assets/SignUpBus.jpg';
import blubus from '../assets/blubus.png';
import LoginBackground2 from '../assets/LoginBackground2.jpg';;

const Field = ({ label, htmlFor, children, error, hint }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label
		htmlFor={htmlFor}
		style={{
		fontWeight: 700,
		fontSize: 13,
		color: '#243d60'
		}}
	>
	{label}
	</label>
    {children}
    {hint ? <div style={{ fontSize: 12, opacity: 0.8 }}>{hint}</div> : null}
    {error ? <div style={{ color: '#b91c1c', fontSize: 12 }}>{error}</div> : null}
  </div>
);

export default function SignUpPage() {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    dob: '',
    gender: '',
    address: '',
    mobile: '',
    email: '',
    user_id: '',
    password: '',
    confirm_password: ''
  });

  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState({});
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 480 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 480);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const navigate = useNavigate();
  //const API_BASE_URL = '';

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const mobileRegex = /^[6-9]\d{9}$/;

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  // === Live validators (with regex checks) ===
  const validateMobileOnBlur = async () => {
    const value = (form.mobile || '').trim();
    if (!value) { setErrors(prev => ({ ...prev, mobile: undefined })); return; }

    if (!mobileRegex.test(value)) {
      setErrors(prev => ({ ...prev, mobile: 'Please enter a valid 10-digit mobile number' }));
      return;
    }

    setChecking(prev => ({ ...prev, mobile: true }));
    try {
      const { data } = await api.get("/users/check", {
        params: { field: 'mobile', value }
      });
      if (data.exists) {
        setErrors(prev => ({ ...prev, mobile: data.message || 'Mobile number already registered.' }));
      } else {
        setErrors(prev => ({ ...prev, mobile: undefined }));
      }
    } finally {
      setChecking(prev => ({ ...prev, mobile: false }));
    }
  };

  const validateEmailOnBlur = async () => {
    const value = (form.email || '').trim();
    if (!value) { setErrors(prev => ({ ...prev, email: undefined })); return; }

    if (!emailRegex.test(value)) {
      setErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
      return;
    }

    setChecking(prev => ({ ...prev, email: true }));
    try {
      const { data } = await api.get("/users/check", {
        params: { field: 'email', value }
      });
      if (data.exists) {
        setErrors(prev => ({ ...prev, email: data.message || 'Email ID already registered.' }));
      } else {
        setErrors(prev => ({ ...prev, email: undefined }));
      }
    } finally {
      setChecking(prev => ({ ...prev, email: false }));
    }
  };

  const validateUserIdOnBlur = async () => {
    const value = (form.user_id || '').trim();
    if (!value) { setErrors(prev => ({ ...prev, user_id: undefined })); return; }
    setChecking(prev => ({ ...prev, user_id: true }));
    try {
      const { data } = await api.get("/users/check", {
        params: { field: 'user_id', value }
      });
      if (data.exists) {
        setErrors(prev => ({ ...prev, user_id: data.message || 'User ID already registered.' }));
      } else {
        setErrors(prev => ({ ...prev, user_id: undefined }));
      }
    } finally {
      setChecking(prev => ({ ...prev, user_id: false }));
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();

    if (
      !form.first_name || !form.last_name || !form.dob || !form.gender ||
      !form.address || !form.mobile || !form.email || !form.user_id ||
      !form.password || !form.confirm_password
    ) {
      alert('Please enter all the details');
      return;
    }
    if (!mobileRegex.test(form.mobile)) {
      alert('Please enter a valid 10-digit mobile number');
      return;
    }
    if (!emailRegex.test(form.email)) {
      alert('Please enter a valid email address');
      return;
    }
    if (form.password !== form.confirm_password) {
      alert('Password and Confirm Password do not match');
      return;
    }
    if (checking.mobile) {
      alert('Please wait until the mobile number is validated.');
      return;
    }
    if (errors.mobile) {
      alert(errors.mobile);
      return;
    }

    try {
      await api.post("/users", form);
      alert('User saved successfully');
      navigate('/');
    } catch (err) {
      const msgs = err.response?.data?.messages;
      if (Array.isArray(msgs) && msgs.length) {
        alert(msgs.join('\n'));
        const fieldErrs = {};
        msgs.forEach(m => {
          const lower = m.toLowerCase();
          if (lower.includes('user id')) fieldErrs.user_id = m;
          if (lower.includes('email'))   fieldErrs.email   = m;
          if (lower.includes('mobile'))  fieldErrs.mobile  = m;
        });
        setErrors(prev => ({ ...prev, ...fieldErrs }));
      } else if (err.response?.data?.message) {
        alert(err.response.data.message);
      } else {
        alert('Error saving user');
      }
    }
  };

  // ===== Styles (responsive, clean) =====
  
  // Professional BluBus registration styling
  const styles = {
    shell: {
  minHeight: '100vh',
  width: '100%',
  backgroundImage: `
    linear-gradient(
          100deg,
          rgba(12, 37, 70, 0.96),
          rgba(18, 48, 82, 0.88)
        ),
    url(${LoginBackground2})
  `,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  backgroundAttachment: 'fixed',
  fontFamily: "'Segoe UI', Arial, sans-serif",
  boxSizing: 'border-box',
  overflowX: 'hidden'
},

    header: {
      height: 82,
      backgroundColor: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: isMobile ? '0 20px' : '0 7%',
      boxSizing: 'border-box',
      boxShadow: '0 2px 12px rgba(0,0,0,0.06)'
    },

    brand: {
      fontSize: isMobile ? 27 : 32,
      fontWeight: 800,
      color: '#123B70',
      letterSpacing: '-1.2px'
    },

    tagline: {
      fontSize: 14,
      color: '#64748b',
      fontWeight: 500
    },

    main: {
      maxWidth: 1180,
      margin: '0 auto',
      padding: isMobile ? '30px 16px' : '55px 24px',
      boxSizing: 'border-box'
    },

    intro: {
      textAlign: 'center',
      color: '#ffffff',
      marginBottom: 30
    },

    eyebrow: {
      fontSize: 12,
      letterSpacing: '2px',
      fontWeight: 800,
      color: '#dbeafe',
      marginBottom: 12
    },

    heading: {
      fontSize: isMobile ? 29 : 42,
      fontWeight: 800,
      color: '#ffffff',
      margin: '0 0 12px',
      letterSpacing: '-1px'
    },

    subtitle: {
      fontSize: isMobile ? 14 : 16,
      lineHeight: 1.7,
      color: '#e2e8f0',
      margin: 0
    },

    canvas: {
  backgroundColor: '#ffffff',
  borderRadius: 22,
  padding: isMobile ? '25px 20px' : '40px 48px',
  boxShadow: '0 25px 65px rgba(0, 0, 0, 0.23)',
  boxSizing: 'border-box'
},

    cardTitle: {
      fontSize: isMobile ? 23 : 28,
      fontWeight: 800,
      color: '#123B70',
      margin: '0 0 8px',
      letterSpacing: '-0.5px'
    },

    cardDescription: {
      fontSize: 14,
      color: '#64748b',
      lineHeight: 1.7,
      margin: '0 0 28px'
    },

    card: {
      display: 'grid',
      gap: isMobile ? 18 : 24
    },

    grid2: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: isMobile ? 18 : 28
    },

    grid3: {
      display: 'grid',
      gridTemplateColumns: isMobile
        ? '1fr'
        : 'repeat(3, minmax(0, 1fr))',
      gap: isMobile ? 18 : 24
    },

    input: {
      width: '100%',
      height: 49,
      padding: '0 14px',
      border: '1px solid #d6e0ec',
      borderRadius: 9,
      backgroundColor: '#fbfcff',
      color: '#1b2d47',
      fontSize: 14,
      fontFamily: 'inherit',
      outlineColor: '#123B70',
      boxSizing: 'border-box'
    },

    btnRow: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 14,
      marginTop: 12,
      flexWrap: 'wrap'
    },

    primaryBtn: {
      minWidth: isMobile ? 120 : 180,
      height: 48,
      backgroundColor: '#123B70',
      color: '#ffffff',
      border: 'none',
      borderRadius: 9,
      cursor: 'pointer',
      fontSize: 15,
      fontWeight: 700,
      fontFamily: 'inherit',
      boxShadow: '0 7px 16px rgba(18,59,112,0.18)'
    },

    secondaryBtn: {
      minWidth: isMobile ? 110 : 150,
      height: 48,
      backgroundColor: '#ffffff',
      color: '#123B70',
      border: '1px solid #cbd5e1',
      borderRadius: 9,
      cursor: 'pointer',
      fontSize: 15,
      fontWeight: 700,
      fontFamily: 'inherit'
    },

    footer: {
      textAlign: 'center',
      color: '#94a3b8',
      fontSize: 12,
      marginTop: 30
    }
  };

  
  return (
    <div style={styles.shell}>

      {/* Header */}
      <header style={styles.header}>
        <div style={styles.brand}>
          BluBus
        </div>

        {!isMobile && (
          <span style={styles.tagline}>
            Your journey, our priority
          </span>
        )}
      </header>
	  

      <main style={styles.main}>

        {/* Page introduction */}
        <section style={styles.intro}>
          <div style={styles.eyebrow}>
            WELCOME TO BLUBUS
          </div>

          <h1 style={styles.heading}>
            Your journey starts here.
          </h1>
          <p style={styles.subtitle}>
            Create your account to enjoy easy booking,
            comfortable travel, and a seamless journey.
          </p>
        </section>

        {/* Registration card */}
        <div style={styles.canvas}>

          <h2 style={styles.cardTitle}>
            Create Your Account
          </h2>

          <p style={styles.cardDescription}>
            User Registration — Please fill in your
            details to get started with BluBus.
          </p>

          <form
            onSubmit={handleSubmit}
            style={styles.card}
          >

            {/* First Name and Last Name */}
            <div style={styles.grid2}>

              <Field
                label="First Name"
                htmlFor="first_name"
              >
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  value={form.first_name}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>
              <Field
                label="Last Name"
                htmlFor="last_name"
              >
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  value={form.last_name}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>

            </div>

            {/* Date of Birth and Gender */}
            <div style={styles.grid2}>

              <Field
                label="Date of Birth"
                htmlFor="dob"
              >
                <input
                  id="dob"
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>

              <Field
                label="Gender"
                htmlFor="gender"
              >
                <select
                  id="gender"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  style={styles.input}
                >
                  <option value="" disabled>
                    Select Gender
                  </option>

                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>

            </div>

            {/* Mobile and Email */}
            <div style={styles.grid2}>

              <Field
                label="Mobile"
                htmlFor="mobile"
                error={errors.mobile}
                hint={
                  checking.mobile
                    ? 'Checking…'
                    : undefined
                }
              >
                <input
                  id="mobile"
                  name="mobile"
                  type="text"
                  value={form.mobile}
                  onChange={handleChange}
                  onBlur={validateMobileOnBlur}
                  aria-invalid={!!errors.mobile}
                  style={{
                    ...styles.input,
                    borderColor: errors.mobile
                      ? '#b91c1c'
                      : '#d6e0ec'
                  }}
                />
              </Field>

              <Field
                label="Email"
                htmlFor="email"
                error={errors.email}
                hint={
                  checking.email
                    ? 'Checking…'
                    : undefined
                }
              >
                <input
                  id="email"
                  name="email"
                  type="text"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={validateEmailOnBlur}
                  aria-invalid={!!errors.email}
                  style={{
                    ...styles.input,
                    borderColor: errors.email
                      ? '#b91c1c'
                      : '#d6e0ec'
                  }}
                />
              </Field>

            </div>

            {/* Address */}
            <Field
              label="Address"
              htmlFor="address"
            >
              <input
                id="address"
                name="address"
                type="text"
                value={form.address}
                onChange={handleChange}
                style={styles.input}
              />
            </Field>

            {/* Account credentials */}
            <div style={styles.grid3}>

              <Field
                label="User ID"
                htmlFor="user_id"
                error={errors.user_id}
                hint={
                  checking.user_id
                    ? 'Checking…'
                    : undefined
                }
              >
                <input
                  id="user_id"
                  name="user_id"
                  type="text"
                  value={form.user_id}
                  onChange={handleChange}
                  onBlur={validateUserIdOnBlur}
                  aria-invalid={!!errors.user_id}
                  style={{
                    ...styles.input,
                    borderColor: errors.user_id
                      ? '#b91c1c'
                      : '#d6e0ec'
                  }}
                />
              </Field>

              <Field
                label="Password"
                htmlFor="password"
              >
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>

              <Field
                label="Confirm Password"
                htmlFor="confirm_password"
              >
                <input
                  id="confirm_password"
                  name="confirm_password"
                  type="password"
                  value={form.confirm_password}
                  onChange={handleChange}
                  style={styles.input}
                />
              </Field>

            </div>

            {/* Existing button interactions */}
            <div style={styles.btnRow}>

              <button
                type="submit"
                disabled={!!checking.mobile}
                style={{
                  ...styles.primaryBtn,
                  opacity: checking.mobile ? 0.7 : 1
                }}
              >
                Submit
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                style={styles.secondaryBtn}
              >
                Back
              </button>

            </div>

          </form>

          <div style={styles.footer}>
            © BluBus · Travel made simple
          </div>

        </div>

      </main>
    </div>
  );

}
