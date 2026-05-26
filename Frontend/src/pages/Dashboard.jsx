import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Dashboard() {
    const [stats, setStats] = useState({ totalStudents: 0, departmentCount: 0 });
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const cachedUser = localStorage.getItem('user');
        if (cachedUser) setUser(JSON.parse(cachedUser));

        const fetchAnalyticsMetrics = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/students/analytics-data`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setStats({
                        totalStudents: response.data.totalStudents,
                        departmentCount: response.data.departmentCount
                    });
                }
            } catch (err) {
                console.error("Dashboard cloud fetch fault:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalyticsMetrics();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-4 mb-8">
                <div>
                    <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">ERP Control Console</h1>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">RNGPIT Campus Infrastructure Operations</p>
                </div>
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-500 mt-2 sm:mt-0 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full self-start">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Core Server Connected
                </div>
            </div>

            <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white p-6 md:p-8 rounded-2xl shadow-xl mb-8">
                <h2 className="text-xl md:text-3xl font-black mb-2">Welcome Back, {user?.name || 'Academic Controller'} 👋</h2>
                <p className="text-xs md:text-sm text-blue-100 max-w-xl font-medium leading-relaxed">
                    System logs active for R.N.G. Patel Institute of Technology data structures. Modify branch listings, audit master documents, and parse graphical charts.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-sm">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Enrolled Students</p>
                    <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-2">{loading ? '...' : stats.totalStudents}</p>
                </div>
                <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-sm">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Engineering Branches</p>
                    <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">{loading ? '...' : stats.departmentCount}</p>
                </div>
                <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-sm">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">System Clearance Level</p>
                    <p className="text-3xl font-black text-amber-500 mt-2">Root Admin</p>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;