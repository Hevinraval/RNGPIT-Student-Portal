import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

function StudentRoute({ children }) {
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

  // Redirect admin users to their panel
  if (role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Require student role (or standard student user)
  if (role !== 'student' && role !== 'user') {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default StudentRoute;