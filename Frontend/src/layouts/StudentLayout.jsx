import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

/**
 * Layout wrapper for Student section.
 * Supports rendering nested routes via React Router <Outlet /> or direct {children}.
 */
function StudentLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Student Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 h-screen overflow-y-auto overflow-x-hidden flex flex-col">
        <div className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1920px] mx-auto w-full">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

export default StudentLayout;