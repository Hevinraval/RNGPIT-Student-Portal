import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/attendance', label: 'Attendance' },
  { to: '/results', label: 'Results' },
  { to: '/assignments', label: 'Assignments' },
  { to: '/timetable', label: 'Timetable' },
  { to: '/notices', label: 'Notices' },
  { to: '/faculty', label: 'Faculty' },
  { to: '/profile', label: 'Profile' },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    navigate('/login');
  };

  return (
    <aside className="w-64 min-h-screen bg-slate-950 border-r border-slate-800 p-6 flex flex-col justify-between text-white">
      <div>
        <h2 className="text-xl font-black tracking-tight mb-8 text-blue-400">RNGPIT Student</h2>
        <nav className="space-y-2">
          {studentLinks.map((link) => (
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
        className="w-full py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white font-bold text-sm transition"
      >
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;