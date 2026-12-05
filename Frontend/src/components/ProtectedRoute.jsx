import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

function ProtectedRoute({ adminOnly = false, allowedRoles = [], children }) {
    const token = localStorage.getItem('token');

    let user = null;
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
            user = JSON.parse(storedUser);
        }
    } catch (err) {
        localStorage.removeItem('user');
    }

    const role = (localStorage.getItem('role') || user?.role || '').toLowerCase();

    const effectiveRoles = adminOnly
        ? ['admin', 'faculty']
        : allowedRoles.map((r) => r.toLowerCase());

    if (!token || token === 'undefined') {
        return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace />;
    }

    if (effectiveRoles.length > 0 && !effectiveRoles.includes(role)) {
        return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
    }

    return children ? children : <Outlet />;
}

export default ProtectedRoute;