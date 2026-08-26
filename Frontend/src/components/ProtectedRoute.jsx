import React from 'react';

import {
    Navigate,
    useLocation
} from 'react-router-dom';


function ProtectedRoute({

    children,

    adminOnly = false,

    studentOnly = false

}) {

    const location = useLocation();


    const token =
        localStorage.getItem('token');


    const storedUser =
        localStorage.getItem('user');


    let user = null;


    try {

        user =
            storedUser
                ? JSON.parse(storedUser)
                : null;

    }

    catch {

        user = null;

    }


    // ==========================================
    // NOT LOGGED IN
    // ==========================================

    if (!token || !user) {

        return (

            <Navigate
                to="/login"
                replace
                state={{
                    from: location
                }}
            />

        );

    }


    // ==========================================
    // ADMIN ONLY
    // ==========================================

    if (
        adminOnly &&
        user.role !== 'admin'
    ) {

        return (

            <Navigate
                to="/login"
                replace
            />

        );

    }


    // ==========================================
    // STUDENT ONLY
    // ==========================================

    if (
        studentOnly &&
        user.role === 'admin'
    ) {

        return (

            <Navigate
                to="/admin/dashboard"
                replace
            />

        );

    }


    return children;

}


export default ProtectedRoute;