import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

const Field = ({ label, htmlFor, children, error, hint }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label htmlFor={htmlFor} style={{ fontWeight: 600 }}>{label}</label>
    {children}
    {hint ? <div style={{ fontSize: 12, opacity: 0.8 }}>{hint}</div> : null}
    {error ? <div style={{ color: '#b91c1c', fontSize: 12 }}>{error}</div> : null}
  </div>
);

export default function AddUserPage() {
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
      await api.post("/addUser", form);
      alert('User saved successfully');
      navigate('/book-ticket');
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
  const styles = {
    shell: {
      minHeight: '100vh',
	  backgroundColor:`#baedf7`,
	  backgroundRepeat:'no-repeat',
	  backgroundSize:'cover',
	  width:'100%',
      padding: isMobile ? 12 : 24,
	  paddingLeft: '20px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      overflowX: 'hidden',
      overflowY: 'auto',
      touchAction: 'auto'
    },
	img: {
	  width:'50%',
	  borderRadius:'15px'
	},
	imageContainer:{
	  width:'20%',
	  margin:'0px',
	  borderRadius:'15px',
	  overflow:'hidden',
	  height:'81vh',
	  backgroundSize:'cover',
	  backgroundRepeat:'no-repeat',
	  textAlign:'center',
	  paddingTop:'26px'
	},
  heading:{
	  color:'black',
	  fontSize:'25px',
  },
  p:{
	  color:'black',
	  fontSize:'15px',
	  fontWeight:'700'
  },
  textContainer:{
	  paddingTop:'40px'
  },
    canvas: {
      width: '70%',
	  height:'85vh',
      margin: '0 ',
	  background:'#ffffff',
	  	  borderRadius:'15px'
    },
    card: {
      border: '1px solid #e7eef6',
      borderRadius: 10,
      padding: isMobile ? 16 : 24,
      display: 'grid',
      gap: isMobile ? 16 : 24
    },
    h2: {
      textAlign: 'center',
      margin: isMobile ? '8px 0 14px' : '8px 0 18px',
      fontSize: isMobile ? 20 : 26,
      color: '#0b3a7a'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      gap: isMobile ? 12 : 70
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr',
      gap: isMobile ? 12 : 45
    },
    input: {
      padding: isMobile ? '9px 10px' : '10px 12px',
      border: '1px solid #cbd5e1',
      borderRadius: 8,
      fontSize: isMobile ? 13.5 : 14.5,
      width: '90%',
      background: '#fff'
    },
    btnRow: {
      display: 'flex',
      justifyContent: 'center',
      gap: isMobile ? 10 : 14
    },
    primaryBtn: {
      background: '#0b73ff',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '8px 14px' : '9px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13.5 : 14.5
    },
    secondaryBtn: {
      background: '#6c757d',
      color: '#fff',
      border: 'none',
      padding: isMobile ? '8px 14px' : '9px 16px',
      borderRadius: 8,
      cursor: 'pointer',
      fontSize: isMobile ? 13.5 : 14.5
    }
  };

  return (
    <div style={styles.shell}>
      <div style={styles.canvas}>
        <h2 style={styles.h2}>User Registration</h2>

        <form onSubmit={handleSubmit} style={styles.card}>
          {/* Row 1 */}
          <div style={styles.grid2}>
            <Field label="First Name" htmlFor="first_name">
              <input id="first_name" name="first_name" type="text" value={form.first_name} onChange={handleChange} style={styles.input} />
            </Field>
            <Field label="Last Name" htmlFor="last_name">
              <input id="last_name" name="last_name" type="text" va  lue={form.last_name} onChange={handleChange} style={styles.input} />
            </Field>
          </div>

          {/* Row 2 */}
          <div style={styles.grid2}>
            <Field label="Date of Birth" htmlFor="dob">
              <input id="dob" name="dob" type="date" value={form.dob} onChange={handleChange} style={styles.input} />
            </Field>
            <Field label="Gender" htmlFor="gender">
              <select id="gender" name="gender" value={form.gender} onChange={handleChange} style={styles.input}>
                <option value="" disabled>Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </Field>
          </div>

          {/* Row 3 */}
          <div style={styles.grid2}>
            <Field label="Mobile" htmlFor="mobile" error={errors.mobile} hint={checking.mobile ? 'Checking…' : undefined}>
              <input
                id="mobile"
                name="mobile"
                type="text"
                value={form.mobile}
                onChange={handleChange}
                onBlur={validateMobileOnBlur}
                aria-invalid={!!errors.mobile}
                style={{ ...styles.input, borderColor: errors.mobile ? '#b91c1c' : '#cbd5e1' }}
              />
            </Field>
            <Field label="Email" htmlFor="email" error={errors.email} hint={checking.email ? 'Checking…' : undefined}>
              <input
                id="email"
                name="email"
                type="text"
                value={form.email}
                onChange={handleChange}
                onBlur={validateEmailOnBlur}
                aria-invalid={!!errors.email}
                style={{ ...styles.input, borderColor: errors.email ? '#b91c1c' : '#cbd5e1' }}
              />
            </Field>
          </div>

          {/* Row 4 */}
          <Field label="Address" htmlFor="address">
            <input id="address" name="address" type="text" value={form.address} onChange={handleChange} style={styles.input} />
          </Field>

          {/* Row 5 */}
          <div style={styles.grid3}>
            <Field label="User ID" htmlFor="user_id" error={errors.user_id} hint={checking.user_id ? 'Checking…' : undefined}>
              <input
                id="user_id"
                name="user_id"
                type="text"
                value={form.user_id}
                onChange={handleChange}
                onBlur={validateUserIdOnBlur}
                aria-invalid={!!errors.user_id}
                style={{ ...styles.input, borderColor: errors.user_id ? '#b91c1c' : '#cbd5e1' }}	
              />
            </Field>
            <Field label="Password" htmlFor="password">
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} style={styles.input} />
            </Field>
            <Field label="Confirm Password" htmlFor="confirm_password">
              <input id="confirm_password" name="confirm_password" type="password" value={form.confirm_password} onChange={handleChange} style={styles.input} />
            </Field>
          </div>

          {/* Buttons */}
          <div style={styles.btnRow}>
            <button type="submit" disabled={!!checking.mobile} style={{ ...styles.primaryBtn, opacity: checking.mobile ? 0.7 : 1 }}>
              Submit
            </button>
            <button type="button" onClick={() => navigate('/')} style={styles.secondaryBtn}>
              Back
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
