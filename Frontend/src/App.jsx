import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Public / student pages
import Home from './pages/Home';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Faculty from './pages/Faculty';
import Results from './pages/Results';
import Notices from './pages/Notices';
import Attendance from './pages/Attendance';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminResults from './pages/admin/AdminResults';
import AdminProfile from './pages/admin/AdminProfile';
import ManageStudents from './pages/admin/ManageStudents';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageNotices from './pages/admin/ManageNotices';
import ManageResults from './pages/admin/ManageResults';
import ManageAttendance from './pages/admin/ManageAttendance';
import AttendanceAnalytics from './pages/admin/AttendanceAnalytics';

import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    const [darkMode, setDarkMode] = useState(true);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    const studentPage = (Component) => (
        <ProtectedRoute>
            <StudentLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                <Component />
            </StudentLayout>
        </ProtectedRoute>
    );

    const adminPage = (Component) => (
        <ProtectedRoute adminOnly>
            <AdminLayout>
                <Component />
            </AdminLayout>
        </ProtectedRoute>
    );

    return (
        <BrowserRouter>
            <Routes>
                {/* Public */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Student area */}
                <Route path="/dashboard" element={studentPage(Dashboard)} />
                <Route path="/students" element={studentPage(Students)} />
                <Route path="/faculty" element={studentPage(Faculty)} />
                <Route path="/results" element={studentPage(Results)} />
                <Route path="/notices" element={studentPage(Notices)} />
                <Route path="/attendance" element={studentPage(Attendance)} />
                <Route path="/analytics" element={studentPage(Analytics)} />
                <Route path="/profile" element={studentPage(Profile)} />

                {/* Admin area */}
                <Route path="/admin/dashboard" element={adminPage(AdminDashboard)} />
                <Route path="/admin/students" element={adminPage(ManageStudents)} />
                <Route path="/admin/faculty" element={adminPage(ManageFaculty)} />
                <Route path="/admin/notices" element={adminPage(ManageNotices)} />
                <Route path="/admin/attendance" element={adminPage(ManageAttendance)} />
                <Route path="/admin/results" element={adminPage(AdminResults)} />
                <Route path="/admin/manage-results" element={adminPage(ManageResults)} />
                <Route path="/admin/analytics" element={adminPage(AdminAnalytics)} />
                <Route path="/admin/attendance-analytics" element={adminPage(AttendanceAnalytics)} />
                <Route path="/admin/profile" element={adminPage(AdminProfile)} />

                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
