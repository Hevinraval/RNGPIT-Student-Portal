import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, GraduationCap, Megaphone, CalendarDays, FileText, ClipboardList, BarChart3, Activity, UserCircle, LogOut } from 'lucide-react';

const menu = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Students', path: '/admin/students', icon: Users },
    { label: 'Faculty', path: '/admin/faculty', icon: GraduationCap },
    { label: 'Notices', path: '/admin/notices', icon: Megaphone },
    { label: 'Attendance', path: '/admin/attendance', icon: CalendarDays },
    { label: 'Results', path: '/admin/results', icon: FileText },
    { label: 'Manage Results', path: '/admin/manage-results', icon: ClipboardList },
    { label: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Attendance Analytics', path: '/admin/attendance-analytics', icon: Activity },
    { label: 'Profile', path: '/admin/profile', icon: UserCircle }
];

function AdminSidebar() {
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login', { replace: true });
    };

    return (
        <aside className="w-72 shrink-0 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col p-5">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">RNGPIT ERP</h1>
                <p className="text-slate-500 text-sm mt-1">Admin Control Panel</p>
            </div>

            <nav className="flex-1 flex flex-col gap-1.5">
                {menu.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={18} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <button
                type="button"
                onClick={logout}
                className="mt-6 w-full py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold transition flex items-center justify-center gap-2"
            >
                <LogOut size={18} />
                Logout
            </button>
        </aside>
    );
}

export default AdminSidebar;
