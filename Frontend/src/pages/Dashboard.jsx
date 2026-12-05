import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, GraduationCap, ShieldCheck, FileText, CalendarDays, Bell, UserCircle } from 'lucide-react';
import API from '../utils/axios';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await API.get('/students/dashboard');
        const userData = response.data?.user;
        setUser(userData);
        if (userData) {
          localStorage.setItem('user', JSON.stringify(userData));
        }
      } catch (error) {
        console.error('Dashboard load error:', error);
        const cachedUser = localStorage.getItem('user');
        if (cachedUser) setUser(JSON.parse(cachedUser));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-10 text-white">
      <div className="mb-8">
        <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">Student Portal</p>
        <h1 className="text-4xl md:text-5xl font-black mt-2">Welcome, {user?.name || 'Student'} 👋</h1>
        <p className="text-slate-400 mt-3">Your academic and campus information in one place.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <User size={28} className="text-blue-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Roll Number</p>
          <p className="text-2xl font-black mt-2 font-mono">{user?.rollNumber || '-'}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <GraduationCap size={28} className="text-emerald-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Department</p>
          <p className="text-2xl font-black mt-2">{user?.department || '-'}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
          <ShieldCheck size={28} className="text-orange-400 mb-4" />
          <p className="text-slate-400 text-sm font-medium">Account Status</p>
          <p className="text-2xl font-black text-emerald-400 mt-2">Protected</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Link to="/results" className="bg-blue-600 hover:bg-blue-700 rounded-3xl p-6 transition shadow-lg hover:scale-[1.02]">
          <FileText size={28} />
          <h2 className="font-black text-xl mt-5">Results</h2>
          <p className="text-blue-100 text-sm mt-2">View semester results and download PDFs.</p>
        </Link>

        <Link to="/attendance" className="bg-emerald-600 hover:bg-emerald-700 rounded-3xl p-6 transition shadow-lg hover:scale-[1.02]">
          <CalendarDays size={28} />
          <h2 className="font-black text-xl mt-5">Attendance</h2>
          <p className="text-emerald-100 text-sm mt-2">Check your attendance records.</p>
        </Link>

        <Link to="/notices" className="bg-purple-600 hover:bg-purple-700 rounded-3xl p-6 transition shadow-lg hover:scale-[1.02]">
          <Bell size={28} />
          <h2 className="font-black text-xl mt-5">Notices</h2>
          <p className="text-purple-100 text-sm mt-2">Read campus announcements.</p>
        </Link>

        <Link to="/profile" className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-3xl p-6 transition shadow-lg hover:scale-[1.02]">
          <UserCircle size={28} />
          <h2 className="font-black text-xl mt-5">Profile</h2>
          <p className="text-slate-400 text-sm mt-2">View your account information.</p>
        </Link>
      </div>
    </div>
  );
}

export default Dashboard;