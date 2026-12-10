// src/components/ViewProfilePage.js
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from "../api/axios";

function ViewProfilePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || JSON.parse(sessionStorage.getItem('user'));

  const defaultAvatar = '/images/default-avatar.png';
  
  //const API_BASE_URL = useMemo(() => `http://${window.location.hostname}:5000`, []);
  //const API_BASE_URL = '';
  
  const versionKey = useMemo(
    () => (user?.last_updated_dttm ? String(user.last_updated_dttm) : ''),
    [user?.last_updated_dttm]
  );

  const resolvedPhotoUrl = useMemo(() => {
    const url = user?.photo_url;
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    return `${api.defaults.baseURL}${url}`;
  }, [user?.photo_url]);

  const srcWithBuster = useMemo(
    () => (resolvedPhotoUrl ? `${resolvedPhotoUrl}?v=${encodeURIComponent(versionKey)}` : defaultAvatar),
    [resolvedPhotoUrl, versionKey]
  );

  const [imgSrc, setImgSrc] = useState(srcWithBuster);
  useEffect(() => {
    setImgSrc(srcWithBuster);
  }, [srcWithBuster]);

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  if (!user) return null;

  const formatDob = (raw) => {
    if (!raw) return '';
    const d = new Date(raw);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  };

  // --- FIXED LAYOUT + SCROLLBARS; DO NOT BLOCK PINCH/ZOOM ---
  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#f0f8ff',
      padding: '32px',
      overflowX: 'auto',
      overflowY: 'auto',
      touchAction: 'auto',       // <— important: allow pinch-zoom and gestures
    },
    container: {
      width: '1200px',
      margin: '0 auto',
    },
    headerCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: '16px',
      display: 'grid',
      gridTemplateColumns: 'auto 1fr auto',
      alignItems: 'center',
      gap: '12px',
      boxShadow: '0 6px 18px rgba(17, 38, 146, 0.07)',
      border: '1px solid #e7eefc',
    },
    avatar: {
      width: 96,
      height: 96,
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid #dde8fb',
      background: '#fff',
      flexShrink: 0,
    },
    nameBlock: { minWidth: 0 },
    name: { fontSize: 22, fontWeight: 700, color: '#0f182a', lineHeight: 1.2 },
    sub: { marginTop: 4, color: '#5b6b86', fontSize: 14, overflowWrap: 'anywhere' },
    editBtn: {
      padding: '10px 14px',
      borderRadius: 8,
      background: '#1677ff',
      color: '#fff',
      border: '1px solid #1677ff',
      cursor: 'pointer',
      fontWeight: 600,
      boxShadow: '0 4px 10px rgba(22,119,255,0.25)',
      whiteSpace: 'nowrap',
    },
    sectionRow: {
      marginTop: '16px',
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: '16px',
      alignItems: 'stretch',
    },
    sideCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: '16px',
      border: '1px solid #e7eefc',
      boxShadow: '0 6px 18px rgba(17, 38, 146, 0.06)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px',
    },
    sideAvatar: {
      width: 160,
      height: 160,
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #dde8fb',
      background: '#fff',
      maxWidth: '100%',
    },
    sideMeta: { textAlign: 'center', color: '#5b6b86', fontSize: 14, overflowWrap: 'anywhere' },
    detailsCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: '16px',
      border: '1px solid #e7eefc',
      boxShadow: '0 6px 18px rgba(17, 38, 146, 0.06)',
      minWidth: 0,
    },
    detailsTitle: { fontSize: 17, fontWeight: 700, marginBottom: '12px', color: '#0f182a' },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      columnGap: '16px',
      rowGap: '12px',
    },
    field: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
    label: { fontSize: 12, color: '#6b7a93', letterSpacing: 0.2, textTransform: 'uppercase', fontWeight: 700 },
    value: {
      fontSize: 16,
      color: '#1b2a46',
      fontWeight: 600,
      wordBreak: 'break-word',
      overflowWrap: 'anywhere',
    },
    full: { gridColumn: '1 / -1' },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.headerCard}>
          <img
            src={imgSrc}
            alt="Profile"
            onError={() => setImgSrc(defaultAvatar)}
            style={styles.avatar}
          />
          <div style={styles.nameBlock}>
            <div style={styles.name}>{user.first_name} {user.last_name}</div>
            <div style={styles.sub}>{user.user_role || 'User'} &nbsp;•&nbsp; ID: {user.user_id}</div>
          </div>
          <button
            style={styles.editBtn}
            onClick={() => navigate('/edit-profile', { state: { user } })}
          >
            Edit Profile
          </button>
        </div>

        <div style={styles.sectionRow}>
          <div style={styles.sideCard}>
            <img
              src={imgSrc}
              alt="Profile large"
              onError={() => setImgSrc(defaultAvatar)}
              style={styles.sideAvatar}
            />
            <div style={{ fontWeight: 700, color: '#0f182a' }}>
              {user.first_name} {user.last_name}
            </div>
            <div style={styles.sideMeta}>{user.email}</div>
            <div style={styles.sideMeta}>{user.mobile}</div>
          </div>

          <div style={styles.detailsCard}>
            <div style={styles.detailsTitle}>Profile Details</div>
            <div style={styles.grid}>
              <div style={styles.field}>
                <div style={styles.label}>First Name</div>
                <div style={styles.value}>{user.first_name || '-'}</div>
              </div>
              <div style={styles.field}>
                <div style={styles.label}>Last Name</div>
                <div style={styles.value}>{user.last_name || '-'}</div>
              </div>
              <div style={styles.field}>
                <div style={styles.label}>Gender</div>
                <div style={styles.value}>{user.gender || '-'}</div>
              </div>
              <div style={styles.field}>
                <div style={styles.label}>Role</div>
                <div style={styles.value}>{user.user_role || '-'}</div>
              </div>
              <div style={styles.field}>
                <div style={styles.label}>Date of Birth</div>
                <div style={styles.value}>{formatDob(user.dob) || '-'}</div>
              </div>
              <div style={styles.field}>
                <div style={styles.label}>User ID</div>
                <div style={styles.value}>{user.user_id}</div>
              </div>			  
			  
			  <div style={styles.field}>
                <div style={styles.label}>Email</div>
                <div style={styles.value}>{user.email}</div>
              </div>
			  
			  <div style={styles.field}>
                <div style={styles.label}>Mobile</div>
                <div style={styles.value}>{user.mobile}</div>
              </div> 
			  			  
              <div style={{ ...styles.field, ...styles.full }}>
                <div style={styles.label}>Address</div>
                <div style={styles.value}>{user.address || '-'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ViewProfilePage;
