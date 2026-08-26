import React from 'react';
import Sidebar from '../components/Sidebar';

function StudentLayout({ children }) {

    return (

        <div className="min-h-screen flex bg-slate-950 text-white">

            {/* STUDENT SIDEBAR */}

            <Sidebar />

            {/* STUDENT CONTENT */}

            <main className="flex-1 min-w-0 overflow-y-auto">

                <div className="p-6 md:p-8">

                    {children}

                </div>

            </main>

        </div>
    );
}

export default StudentLayout;