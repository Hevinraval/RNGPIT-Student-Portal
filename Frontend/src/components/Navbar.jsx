import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

function Navbar({ darkMode, setDarkMode }) {
    const navigate = useNavigate();
    const location = useLocation();
    const token = localStorage.getItem('token');
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;
    const navLinkClass = (path) => `px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
        isActive(path) 
        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
    }`;

    return (
        <nav className="sticky top-0 z-50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
                            </svg>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-black text-base tracking-tight leading-none text-slate-900 dark:text-white">
                                RNGPIT ERP
                            </span>
                            <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mt-1 hidden sm:inline">
                                FETR • BARDOLI
                            </span>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center space-x-1">
                        {token ? (
                            <>
                                <Link to="/dashboard" className={navLinkClass('/dashboard')}>Dashboard</Link>
                                <Link to="/students" className={navLinkClass('/students')}>Registrar Logs</Link>
                                <Link to="/analytics" className={navLinkClass('/analytics')}>Analytics Matrix</Link>
                                <Link to="/profile" className={navLinkClass('/profile')}>Admin Profile</Link>
                                <button onClick={handleLogout} className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/" className={navLinkClass('/')}>Portal Home</Link>
                                <Link to="/login" className={navLinkClass('/login')}>Login</Link>
                                <Link to="/register" className="ml-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:scale-[1.03] active:scale-95 transition-all duration-200">
                                    Register Node
                                </Link>
                            </>
                        )}
                        <div className="w-[1px] h-5 bg-slate-200 dark:bg-slate-800 mx-2" />
                        <button onClick={() => setDarkMode(!darkMode)} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/40 dark:border-slate-700/40 flex items-center justify-center shadow-sm">
                            {darkMode ? '☀️' : '🌙'}
                        </button>
                    </div>

                    <div className="md:hidden flex items-center gap-2">
                        <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">{darkMode ? '☀️' : '🌙'}</button>
                        <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-slate-600 dark:text-slate-300 text-xl font-bold">{isOpen ? '✕' : '☰'}</button>
                    </div>
                </div>
            </div>
            {isOpen && (
                <div className="md:hidden px-4 pt-2 pb-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-1.5">
                    {token ? (
                        <>
                            <Link to="/dashboard" onClick={() => setIsOpen(false)} className={navLinkClass('/dashboard')}>Dashboard</Link>
                            <Link to="/students" onClick={() => setIsOpen(false)} className={navLinkClass('/students')}>Registrar Logs</Link>
                            <Link to="/analytics" onClick={() => setIsOpen(false)} className={navLinkClass('/analytics')}>Analytics Matrix</Link>
                            <Link to="/profile" onClick={() => setIsOpen(false)} className={navLinkClass('/profile')}>Admin Profile</Link>
                            <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-xs font-bold text-red-500 uppercase tracking-wider">Exit Session</button>
                        </>
                    ) : (
                        <>
                            <Link to="/" onClick={() => setIsOpen(false)} className={navLinkClass('/')}>Portal Home</Link>
                            <Link to="/login" onClick={() => setIsOpen(false)} className={navLinkClass('/login')}>Login</Link>
                            <Link to="/register" onClick={() => setIsOpen(false)} className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-center text-xs uppercase tracking-wider">Register Node</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}

export default Navbar;