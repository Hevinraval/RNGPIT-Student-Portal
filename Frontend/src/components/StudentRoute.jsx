import React from 'react';
import { Navigate } from 'react-router-dom';

function StudentRoute({ children }) {

    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
        return <Navigate to="/login" replace />;
    }

    let user;

    try {
        user = JSON.parse(userData);
    } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');

        return <Navigate to="/login" replace />;
    }

    // Admin cannot enter student section
    if (user.role === 'admin') {
        return <Navigate to="/admin/dashboard" replace />;
    }

    // Only students
    if (user.role !== 'student') {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default StudentRoute;