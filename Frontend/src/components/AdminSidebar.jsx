import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/students', label: 'Manage Students' },
  { to: '/admin/faculties', label: 'Manage Faculty' },
  { to: '/admin/subjects', label: 'Manage Subjects' },
  { to: '/admin/timetables', label: 'Manage Timetable' },
  { to: '/admin/assignments', label: 'Manage Assignments' },
  { to: '/admin/attendance', label: 'Manage Attendance' },
  { to: '/admin/results', label: 'Manage Results' },
  { to: '/admin/notices', label: 'Manage Notices' },
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/profile', label: 'Admin Profile' },
];

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/admin/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-950 border-r border-slate-800 p-6 flex flex-col justify-between text-white">
      <div>
        <h2 className="text-xl font-black tracking-tight mb-8 text-cyan-400">RNGPIT Admin</h2>
        <nav className="space-y-1.5">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <button
        onClick={handleLogout}
        className="w-full mt-6 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white font-bold text-sm transition"
      >
        Logout
      </button>
    </aside>
  );
}

export default AdminSidebar;