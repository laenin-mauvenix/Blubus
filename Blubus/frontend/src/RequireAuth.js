// src/RequireAuth.js
import React, { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

export default function RequireAuth({ children }) {
  const navigate = useNavigate();
  const user = sessionStorage.getItem('user');

  // Handle browser back/forward cache (bfcache)
  useEffect(() => {
    const onPageShow = (e) => {
      const nav = performance.getEntriesByType('navigation')[0];
      const isBF = e.persisted || nav?.type === 'back_forward';
      if (isBF && !sessionStorage.getItem('user')) {
        navigate('/login', { replace: true });
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [navigate]);

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
