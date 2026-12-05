import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Public / Student Pages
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
import Assignments from './pages/Assignments';
import Timetable from './pages/Timetable';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminProfile from './pages/admin/AdminProfile';
import ManageStudents from './pages/admin/ManageStudents';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageNotices from './pages/admin/ManageNotices';
import ManageResults from './pages/admin/ManageResults';
import ManageAttendance from './pages/admin/ManageAttendance';
import ManageAssignments from './pages/admin/ManageAssignments';
import ManageSubjects from './pages/admin/ManageSubjects';
import ManageTimetable from './pages/admin/ManageTimetable';
import AttendanceAnalytics from './pages/admin/AttendanceAnalytics';

// Layouts & Protection
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    const [darkMode, setDarkMode] = useState(true);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
    }, [darkMode]);

    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Student Protected Routes */}
                <Route
                    element={
                        <ProtectedRoute>
                            <StudentLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                                <Outlet />
                            </StudentLayout>
                        </ProtectedRoute>
                    }
                >

                    
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/faculty" element={<Faculty />} />
                    <Route path="/results" element={<Results />} />
                    <Route path="/notices" element={<Notices />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route path="/assignments" element={<Assignments />} />
                    <Route path="/timetable" element={<Timetable />} />
                    <Route path="/analytics" element={<Analytics />} />
                    <Route path="/profile" element={<Profile />} />
                    
                </Route>

                {/* Admin Protected Routes */}
                <Route
                    element={
                        <ProtectedRoute adminOnly>
                            <AdminLayout>
                                <Outlet />
                            </AdminLayout>
                        </ProtectedRoute>
                    }
                >
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/students" element={<ManageStudents />} />
                    <Route path="/admin/faculty" element={<ManageFaculty />} />
                    <Route path="/admin/faculties" element={<ManageFaculty />} />
                    <Route path="/admin/subjects" element={<ManageSubjects />} />
                    <Route path="/admin/timetables" element={<ManageTimetable />} />
                    <Route path="/admin/assignments" element={<ManageAssignments />} />
                    <Route path="/admin/notices" element={<ManageNotices />} />
                    <Route path="/admin/attendance" element={<ManageAttendance />} />
                    <Route path="/admin/results" element={<ManageResults />} />
                    <Route path="/admin/manage-results" element={<ManageResults />} />
                    <Route path="/admin/analytics" element={<AdminAnalytics />} />
                    <Route path="/admin/attendance-analytics" element={<AttendanceAnalytics />} />
                    <Route path="/admin/profile" element={<AdminProfile />} />
                    <Route path="/admin/manage-students" element={<ManageStudents />} />
                    <Route path="/admin/manage-faculty" element={<ManageFaculty />} />
                    <Route path="/admin/manage-subjects" element={<ManageSubjects />} />
                    <Route path="/admin/manage-timetables" element={<ManageTimetable />} />
                    <Route path="/admin/manage-assignments" element={<ManageAssignments />} />
                    <Route path="/admin/manage-notices" element={<ManageNotices />} />
                    <Route path="/admin/manage-attendance" element={<ManageAttendance />} />
                    
                </Route>

                {/* Fallback Redirects */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;