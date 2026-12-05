import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function AdminRoute({ children }) {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (!token || !userData) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  let user = null;
  try {
    user = JSON.parse(userData);
  } catch (error) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  const role = user?.role?.toLowerCase();

  // Restrict non-admin users from admin routes
  if (role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;