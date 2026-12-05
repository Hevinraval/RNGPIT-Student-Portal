import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';

/**
 * Layout wrapper for Admin section.
 * Supports rendering nested routes via React Router <Outlet /> or direct {children}.
 */
function AdminLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Admin Sidebar Navigation */}
      <AdminSidebar />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 h-screen overflow-y-auto overflow-x-hidden flex flex-col">
        <div className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1920px] mx-auto w-full">
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;