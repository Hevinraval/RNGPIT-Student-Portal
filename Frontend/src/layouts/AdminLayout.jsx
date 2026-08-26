import React from 'react';
import AdminSidebar from '../components/AdminSidebar';

function AdminLayout({ children }) {
    return (
        <div className="min-h-screen flex bg-slate-950 text-white">

            <AdminSidebar />

            <main className="flex-1 min-w-0 overflow-x-hidden">

                <div className="p-6 md:p-8 lg:p-10">
                    {children}
                </div>

            </main>

        </div>
    );
}

export default AdminLayout;