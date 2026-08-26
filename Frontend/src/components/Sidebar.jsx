import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Sidebar() {

    const navigate = useNavigate();

    const logoutHandler = () => {

        localStorage.removeItem('token');
        localStorage.removeItem('user');

        navigate('/login', {
            replace: true
        });
    };

    const menuClass = ({ isActive }) => {

        return `
            flex
            items-center
            gap-3
            px-4
            py-3
            rounded-2xl
            font-bold
            text-sm
            transition-all
            duration-300

            ${
                isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }
        `;
    };

    return (

        <aside className="
            w-72
            min-h-screen
            bg-slate-900
            border-r
            border-slate-800
            flex
            flex-col
            p-5
        ">

            {/* STUDENT LOGO */}

            <div className="mb-10">

                <h1 className="
                    text-3xl
                    font-black
                    text-white
                ">
                    RNGPIT ERP
                </h1>

                <p className="
                    text-slate-500
                    text-sm
                    mt-1
                ">
                    Student Portal
                </p>

            </div>

            {/* STUDENT MENU */}

            <nav className="
                flex
                flex-col
                gap-3
                flex-1
            ">

                <NavLink
                    to="/dashboard"
                    className={menuClass}
                >
                    📊 Dashboard
                </NavLink>

                <NavLink
                    to="/faculty"
                    className={menuClass}
                >
                    👩‍🏫 Faculty
                </NavLink>

                <NavLink
                    to="/notices"
                    className={menuClass}
                >
                    📢 Notices
                </NavLink>

                <NavLink
                    to="/students"
                    className={menuClass}
                >
                    👨‍🎓 Students
                </NavLink>

                <NavLink
                    to="/attendance"
                    className={menuClass}
                >
                    🗓️ Attendance
                </NavLink>

                <NavLink
                    to="/results"
                    className={menuClass}
                >
                    📑 Results
                </NavLink>

                <NavLink
                    to="/analytics"
                    className={menuClass}
                >
                    📈 Analytics
                </NavLink>

                <NavLink
                    to="/profile"
                    className={menuClass}
                >
                    👤 Profile
                </NavLink>

            </nav>

            {/* LOGOUT */}

            <button
                onClick={logoutHandler}
                className="
                    mt-8
                    w-full
                    py-3
                    rounded-2xl
                    bg-red-500
                    hover:bg-red-600
                    text-white
                    font-bold
                    transition
                "
            >
                Logout
            </button>

        </aside>
    );
}

export default Sidebar;