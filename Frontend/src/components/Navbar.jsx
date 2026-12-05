import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, Sun, Moon, LogOut } from 'lucide-react';

function Navbar({ darkMode, setDarkMode }) {
  const navigate = useNavigate();

  let user = null;
  try {
    const raw = localStorage.getItem('user');
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }

  const token = localStorage.getItem('token');
  const isLoggedIn = Boolean(token) && Boolean(user);
  const userRole = user?.role?.toLowerCase();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const navLinks = isLoggedIn
    ? userRole === 'admin'
      ? [
          ['Admin Dashboard', '/admin/dashboard'],
          ['Students', '/admin/students'],
          ['Faculty', '/admin/faculty'],
          ['Results', '/admin/results'],
          ['Notices', '/admin/notices'],
          ['Analytics', '/admin/analytics'],
        ]
      : [
          ['Dashboard', '/dashboard'],
          ['Faculty', '/faculty'],
          ['Notices', '/notices'],
          ['Attendance', '/attendance'],
          ['Results', '/results'],
          ['Analytics', '/analytics'],
          ['Profile', '/profile'],
        ]
    : [
        ['Portal Home', '/'],
        ['Login', '/login'],
        ['Register', '/register'],
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl bg-[#020817]/90">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between min-h-20 gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg">
              <GraduationCap size={24} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black text-white">RNGPIT ERP</h1>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-slate-400">
                {userRole === 'admin' ? 'Admin Portal' : 'Student Portal'}
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 overflow-x-auto">
            {navLinks.map(([name, path]) => (
              <NavLink
                key={path}
                to={path}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {name}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 text-red-300 hover:bg-red-600 hover:text-white transition font-bold text-xs"
              >
                <LogOut size={15} />
                Logout
              </button>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center hover:bg-white/10 transition text-white"
              aria-label="Toggle theme"
            >
              {darkMode ? (
                <Sun size={18} className="text-yellow-400" />
              ) : (
                <Moon size={18} className="text-blue-400" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;