import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/axios';

// Smooth ease-out count-up animation for KPI metrics
function useCountUp(target, duration = 850) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end === 0) {
      setCount(0);
      return;
    }
    let startTime = null;
    let frameId;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));
      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return count;
}

function AdminDashboard() {
  const [stats, setStats] = useState({
    students: 0,
    departments: 0,
    faculty: 0,
    results: 0,
  });
  const [recentNotices, setRecentNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  const adminUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || {};
    } catch {
      return {};
    }
  })();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [stuRes, facRes, resRes, notRes] = await Promise.all([
          API.get('/students/all').catch(() => API.get('/students').catch(() => ({ data: [] }))),
          API.get('/faculties/all').catch(() => API.get('/faculty/all').catch(() => ({ data: [] }))),
          API.get('/results/all').catch(() => API.get('/results').catch(() => ({ data: [] }))),
          API.get('/notices/all').catch(() => ({ data: { notices: [] } })),
        ]);

        const studentsList = stuRes.data.students || stuRes.data || [];
        const facultyList = facRes.data.faculties || facRes.data.faculty || facRes.data || [];
        const resultsList = resRes.data.results || resRes.data || [];
        const noticesList = notRes.data.notices || [];

        const uniqueDepts = new Set(
          studentsList
            .map((s) => (s.department || '').trim().toUpperCase())
            .filter(Boolean)
        );

        setStats({
          students: studentsList.length,
          departments: uniqueDepts.size || (studentsList.length > 0 ? 1 : 0),
          faculty: facultyList.length,
          results: resultsList.length,
        });

        setRecentNotices(noticesList.slice(0, 3));
      } catch (err) {
        console.error('Admin Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const animatedStudents = useCountUp(stats.students);
  const animatedDepartments = useCountUp(stats.departments);
  const animatedFaculty = useCountUp(stats.faculty);
  const animatedResults = useCountUp(stats.results);

  const kpiCards = [
    {
      label: 'Students',
      value: animatedStudents,
      sub: 'Active Enrolled',
      gradient: 'from-blue-500 to-cyan-400',
      iconBg: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      glow: 'group-hover:shadow-blue-500/20',
      delay: '60ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: 'Departments',
      value: animatedDepartments,
      sub: 'Academic Branches',
      gradient: 'from-emerald-400 to-teal-500',
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      glow: 'group-hover:shadow-emerald-500/20',
      delay: '140ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      label: 'Faculty',
      value: animatedFaculty,
      sub: 'Teaching Members',
      gradient: 'from-purple-500 to-fuchsia-500',
      iconBg: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
      glow: 'group-hover:shadow-purple-500/20',
      delay: '220ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      label: 'Results Records',
      value: animatedResults,
      sub: 'Published Marksheets',
      gradient: 'from-amber-400 to-orange-500',
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      glow: 'group-hover:shadow-amber-500/20',
      delay: '300ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ];

  const primaryActions = [
    {
      title: 'Manage Students',
      desc: 'Enroll, edit profiles & track cohorts',
      to: '/admin/students',
      accent: 'from-blue-600/30 via-blue-600/10 to-transparent',
      border: 'hover:border-blue-500/60',
      badge: 'bg-blue-600 text-white shadow-blue-600/40',
      delay: '360ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      title: 'Manage Faculty',
      desc: 'Assign subjects & department roles',
      to: '/admin/faculty',
      accent: 'from-purple-600/30 via-purple-600/10 to-transparent',
      border: 'hover:border-purple-500/60',
      badge: 'bg-purple-600 text-white shadow-purple-600/40',
      delay: '420ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: 'Manage Results',
      desc: 'Upload grades, SPI/CPI & marksheets',
      to: '/admin/manage-results',
      accent: 'from-emerald-600/30 via-emerald-600/10 to-transparent',
      border: 'hover:border-emerald-500/60',
      badge: 'bg-emerald-600 text-white shadow-emerald-600/40',
      delay: '480ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      title: 'Attendance Analytics',
      desc: 'Monitor daily presence & defaulters',
      to: '/admin/attendance-analytics',
      accent: 'from-orange-600/30 via-orange-600/10 to-transparent',
      border: 'hover:border-orange-500/60',
      badge: 'bg-orange-600 text-white shadow-orange-600/40',
      delay: '540ms',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  const secondaryModules = [
    { label: 'Mark Attendance', to: '/admin/attendance', dot: 'bg-cyan-400' },
    { label: 'Publish Notices', to: '/admin/notices', dot: 'bg-rose-400' },
    { label: 'Manage Timetable', to: '/admin/timetables', dot: 'bg-indigo-400' },
    { label: 'Manage Assignments', to: '/admin/assignments', dot: 'bg-amber-400' },
    { label: 'Manage Subjects', to: '/admin/subjects', dot: 'bg-emerald-400' },
    { label: 'Executive Analytics', to: '/admin/analytics', dot: 'bg-purple-400' },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes dashFadeUp {
          0% { opacity: 0; transform: translateY(20px) scale(0.98); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(20px, -18px) scale(1.08); opacity: 0.55; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        .dash-reveal {
          opacity: 0;
          animation: dashFadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .orb-float {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .card-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .card-shimmer:hover::after {
          animation: shimmerSweep 0.85s ease-out;
        }
      `}</style>

      {/* Subtle Cyber Dot Matrix + Ambient Orbs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] orb-float" />
      <div className="pointer-events-none absolute top-1/4 -right-24 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px] orb-float" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-emerald-500/15 blur-[120px]" />

      {/* Header */}
      <div
        className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10 dash-reveal"
        style={{ animationDelay: '0ms' }}
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
              Administration • RNGPIT ERP Command
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-slate-400 text-sm md:text-base mt-1.5">
            Welcome back{adminUser?.name ? `, ${adminUser.name}` : ''}. Manage students, faculty, academics, and campus operations.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start lg:self-auto">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5 text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Academic Session
            </p>
            <p className="text-sm font-black text-cyan-400">2026–27 • Odd/Even</p>
          </div>
        </div>
      </div>

      {/* Top Row: 4 Glassmorphic KPI Stat Cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            style={{ animationDelay: card.delay }}
            className={`dash-reveal card-shimmer group relative overflow-hidden rounded-3xl border border-white/10 hover:border-white/25 bg-slate-900/65 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 shadow-xl ${card.glow}`}
          >
            {/* Luminous Top Edge */}
            <div
              className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.gradient} opacity-75 group-hover:opacity-100 transition-opacity`}
            />

            <div className="flex items-center justify-between mb-5">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${card.iconBg}`}
              >
                {card.icon}
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-400">
                {card.sub}
              </span>
            </div>

            <p className="text-sm font-semibold text-slate-400">{card.label}</p>
            <p className="text-4xl font-black text-white mt-1 tracking-tight">
              {loading ? '—' : card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Middle Row: 4 Primary Action Cards with Glow & Arrow Motion */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {primaryActions.map((action) => (
          <Link
            key={action.title}
            to={action.to}
            style={{ animationDelay: action.delay }}
            className={`dash-reveal card-shimmer group relative overflow-hidden rounded-3xl border border-white/10 ${action.border} bg-slate-900/70 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl`}
          >
            {/* Subtle Radial Corner Gradient */}
            <div
              className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${action.accent} opacity-70 group-hover:opacity-100 transition-opacity`}
            />

            <div className="relative z-10 flex items-center justify-between mb-6">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 ${action.badge}`}
              >
                {action.icon}
              </div>
              <span className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-slate-300 group-hover:translate-x-1 group-hover:bg-white/15 group-hover:text-white transition-all">
                →
              </span>
            </div>

            <div className="relative z-10">
              <h2 className="text-xl font-black text-white tracking-tight">
                {action.title}
              </h2>
              <p className="text-xs text-slate-300/80 mt-1">{action.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Bottom Row: Academic Operations Bar + Live Campus Notices */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Module Launcher */}
        <div
          style={{ animationDelay: '600ms' }}
          className="dash-reveal lg:col-span-6 rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-6 md:p-7"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-black text-white">Academic Operations</h3>
              <p className="text-xs text-slate-400">
                Direct shortcuts to daily ERP management tools
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {secondaryModules.map((mod) => (
              <Link
                key={mod.label}
                to={mod.to}
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-blue-500/40 px-4 py-3.5 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${mod.dot}`} />
                  <span className="text-sm font-bold text-slate-200 group-hover:text-white">
                    {mod.label}
                  </span>
                </div>
                <span className="text-xs text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Campus Notices Preview */}
        <div
          style={{ animationDelay: '660ms' }}
          className="dash-reveal lg:col-span-6 rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-6 md:p-7 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-black text-white">Latest Campus Notices</h3>
                <p className="text-xs text-slate-400">
                  Recently published announcements
                </p>
              </div>
              <Link
                to="/admin/notices"
                className="text-xs font-bold text-blue-400 hover:text-blue-300"
              >
                Manage All →
              </Link>
            </div>

            {recentNotices.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 text-center text-sm text-slate-400">
                No notices published yet. Click{' '}
                <Link to="/admin/notices" className="text-blue-400 font-bold underline">
                  Manage All
                </Link>{' '}
                to create one.
              </div>
            ) : (
              <div className="space-y-3">
                {recentNotices.map((n) => (
                  <div
                    key={n._id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">{n.title}</p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {n.content || n.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      {n.category || 'General'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;