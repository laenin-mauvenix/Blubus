// src/components/EditProfilePage.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
//import axios from 'axios';
import api from "../api/axios";

function EditProfilePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = location.state?.user || JSON.parse(sessionStorage.getItem('user'));
  
  const defaultAvatar = '/images/default-avatar.png';

const versionKey = useMemo(
  () =>
    user?.last_updated_dttm
      ? String(user.last_updated_dttm)
      : String(Date.now()),
  [user?.last_updated_dttm]
);

const resolvedPhotoUrl = useMemo(() => {
  const url = user?.photo_url;

  if (!url) {
    return null;
  }

  // If database already contains full URL
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  // api.defaults.baseURL = http://localhost:5000/api
  // We need http://localhost:5000
  const serverUrl = api.defaults.baseURL.replace(/\/api\/?$/, '');

  return `${serverUrl}${url}`;
}, [user?.photo_url]);

const srcWithBuster = useMemo(() => {
  if (!resolvedPhotoUrl) {
    return defaultAvatar;
  }

  return `${resolvedPhotoUrl}?v=${encodeURIComponent(versionKey)}`;
}, [resolvedPhotoUrl, versionKey]);

const [imgSrc, setImgSrc] = useState(defaultAvatar);

useEffect(() => {
  setImgSrc(srcWithBuster);
}, [srcWithBuster]);
  

  const initialPreview = useMemo(
    () => (resolvedPhotoUrl ? `${resolvedPhotoUrl}?v=${encodeURIComponent(versionKey)}` : defaultAvatar),
    [resolvedPhotoUrl, versionKey]
  );

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    address: '',
  });

  const [photoAction, setPhotoAction] = useState('keep'); // 'keep' | 'replace' | 'remove'
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(initialPreview);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    setFormData({
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      address: user.address || '',
    });
    setPreview(initialPreview);
  }, [user, initialPreview]);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  useEffect(() => {
    // Revoke blob URL when preview changes or on unmount
    return () => {
      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleChange = (e) =>
    setFormData((s) => ({ ...s, [e.target.name]: e.target.value }));

  const onPickFile = () => fileInputRef.current?.click();

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 3 MB cap and type guard
    if (!/^image\/(png|jpe?g|webp)$/i.test(file.type) || file.size > 3 * 1024 * 1024) {
      alert('Please choose a JPG/PNG/WebP up to 3 MB.');
      return;
    }

    setSelectedFile(file);
    setPhotoAction('replace');

    const objUrl = URL.createObjectURL(file);
    setPreview(objUrl);
  };

  const onRemovePhoto = () => {
    setSelectedFile(null);
    setPhotoAction('remove');
    setPreview(defaultAvatar);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const fd = new FormData();
      fd.append('user_id', user.user_id);
      fd.append('first_name', formData.first_name ?? '');
      fd.append('last_name', formData.last_name ?? '');
      fd.append('address', formData.address ?? '');
      fd.append('photo_action', photoAction);
      if (photoAction === 'replace' && selectedFile) {
        fd.append('photo', selectedFile);
      }

      // axios will set multipart boundary automatically
      const resp = await api.put("/editProfile", fd);

	  const updatedUser = resp?.data?.user || user;

// Cache-busting so browser loads the new image
		if (updatedUser.photo_url) {
			updatedUser.photo_url =
			`${updatedUser.photo_url}?v=${Date.now()}`;
		}

// Save updated user in sessionStorage
		

		const id = updatedUser.id;

// Navigate
		navigate(`/user-details/${id}`);
	} catch (err) {
      console.error('Error in edit profile API:', err.response?.data || err.message);
      alert(err.response?.data?.message || 'Error updating profile');
    }
  };

  if (!user) return null;

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#f0f8ff',
      padding: 32,
      overflowX: 'auto',
      overflowY: 'auto',
      touchAction: 'auto',
    },
    container: {
      width: 1200,
      margin: '0 auto',
    },
    headerCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: 24,
      display: 'flex',
      alignItems: 'center',
      gap: 18,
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
    nameBlock: { flex: 1, minWidth: 0 },
    name: { fontSize: 22, fontWeight: 700, color: '#0f182a', lineHeight: 1.2 },
    sub: { marginTop: 6, color: '#5b6b86', fontSize: 14 },
    saveBtn: {
      padding: '10px 16px',
      borderRadius: 8,
      background: '#1677ff',
      color: '#fff',
      border: '1px solid #1677ff',
      cursor: 'pointer',
      fontWeight: 600,
      boxShadow: '0 4px 10px rgba(22,119,255,0.25)',
    },
    sectionRow: {
      marginTop: 20,
      display: 'grid',
      gridTemplateColumns: '320px 1fr',
      gap: 20,
      alignItems: 'stretch',
    },
    sideCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: 20,
      border: '1px solid #e7eefc',
      boxShadow: '0 6px 18px rgba(17, 38, 146, 0.06)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 12,
    },
    sideAvatar: {
      width: 160,
      height: 160,
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #dde8fb',
      background: '#fff',
    },
    btnRow: { display: 'flex', gap: 8, marginTop: 8 },
    btnPrimary: {
      padding: '9px 12px',
      background: '#1890ff',
      color: '#fff',
      border: 'none',
      borderRadius: 6,
      cursor: 'pointer',
    },
    btnGray: {
      padding: '9px 12px',
      background: '#6c757d',
      color: '#fff',
      border: 'none',
      borderRadius: 6,
      cursor: 'pointer',
    },
    sideMeta: { textAlign: 'center', color: '#5b6b86', fontSize: 13 },
    detailsCard: {
      background: '#ffffff',
      borderRadius: 12,
      padding: 24,
      border: '1px solid #e7eefc',
      boxShadow: '0 6px 18px rgba(17, 38, 146, 0.06)',
    },
    detailsTitle: { fontSize: 16, fontWeight: 700, marginBottom: 14, color: '#0f182a' },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '14px 24px',
    },
    field: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
    label: {
      fontSize: 12,
      color: '#6b7a93',
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      fontWeight: 700,
    },
    value: { fontSize: 15, color: '#1b2a46', fontWeight: 600, wordBreak: 'break-word' },
    input: { padding: '10px 12px', border: '1px solid #d8e0ef', borderRadius: 8, fontSize: 15 },
    full: { gridColumn: '1 / -1' },
    actionRow: { display: 'flex', gap: 10, marginTop: 18 },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.headerCard}>
          <img
            src={preview}
            alt="Profile"
            onError={(e) => {
              e.currentTarget.src = defaultAvatar;
            }}
            style={styles.avatar}
          />
          <div style={styles.nameBlock}>
            <div style={styles.name}>
              {user.first_name} {user.last_name}
            </div>
            <div style={styles.sub}>
              {user.user_role || 'User'} &nbsp;•&nbsp; ID: {user.user_id}
            </div>
          </div>

          <button type="button" style={styles.saveBtn} onClick={handleSubmit}>
            Save Changes
          </button>
        </div>

        <div style={styles.sectionRow}>
          <div style={styles.sideCard}>
            <img
              src={preview}
              alt="Profile large"
              onError={(e) => {
                e.currentTarget.src = defaultAvatar;
              }}
              style={styles.sideAvatar}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onFileChange}
              style={{ display: 'none' }}
            />
            <div style={styles.btnRow}>
              <button type="button" onClick={onPickFile} style={styles.btnPrimary}>
                Add / Replace
              </button>
              <button type="button" onClick={onRemovePhoto} style={styles.btnGray}>
                Remove
              </button>
            </div>
            <div style={{ color: '#666', fontSize: 12 }}>JPG/PNG/WebP, up to 3 MB</div>
            <div style={styles.sideMeta}>{user.email}</div>
            <div style={styles.sideMeta}>{user.mobile}</div>
          </div>

          <form onSubmit={handleSubmit} style={styles.detailsCard}>
            <div style={styles.detailsTitle}>Edit Profile Details</div>
            <div style={styles.grid}>
              <div style={styles.field}>
                <div style={styles.label}>First Name</div>
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <div style={styles.label}>Last Name</div>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  style={styles.input}
                />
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
                <div style={styles.value}>
                  {user.dob ? new Date(user.dob).toLocaleDateString('en-GB') : '-'}
                </div>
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
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.actionRow}>
              <button type="submit" style={styles.saveBtn}>
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => navigate('/profile', { state: { user } })}
                style={{ ...styles.saveBtn, background: '#6c757d', borderColor: '#6c757d' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfilePage;
