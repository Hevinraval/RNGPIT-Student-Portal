import React, { useEffect, useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import API from '../../utils/axios';

const CHART_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

// Smooth count-up hook for KPI numbers
function useCountUp(target, duration = 900) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end === 0) {
      setCount(0);
      return;
    }
    let startTime = null;
    let animationFrame;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * end));
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return count;
}

// Custom Glassmorphic Tooltip for Recharts
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-2xl border border-white/15 bg-slate-950/90 backdrop-blur-xl px-4 py-3 shadow-2xl shadow-blue-950/50">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
        {label || item.name}
      </p>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: item.color || '#3b82f6' }}
        />
        <p className="text-base font-black text-white">
          {item.value}{' '}
          <span className="text-xs font-medium text-slate-400">Students</span>
        </p>
      </div>
    </div>
  );
}

function AdminAnalytics() {
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalyticsData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [stuRes, facRes, attRes] = await Promise.all([
        API.get('/students/all').catch(() => API.get('/students')),
        API.get('/faculties/all').catch(() => ({ data: { faculties: [] } })),
        API.get('/attendance/all').catch(() => ({ data: { attendance: [] } })),
      ]);

      setStudents(stuRes.data.students || stuRes.data || []);
      setFaculties(facRes.data.faculties || facRes.data.faculty || []);
      setAttendance(attRes.data.attendance || attRes.data.records || []);
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  // Aggregate department & semester distributions
  const { deptData, semesterData, attendanceRate } = useMemo(() => {
    const deptMap = {};
    const semMap = {};

    students.forEach((s) => {
      const dept = (s.department || 'Unassigned').toUpperCase();
      deptMap[dept] = (deptMap[dept] || 0) + 1;

      const sem = s.semester ? `Sem ${s.semester}` : 'Other';
      semMap[sem] = (semMap[sem] || 0) + 1;
    });

    const formattedDept = Object.entries(deptMap)
      .map(([name, studentsCount]) => ({
        name,
        students: studentsCount,
        percentage: students.length
          ? Math.round((studentsCount / students.length) * 100)
          : 0,
      }))
      .sort((a, b) => b.students - a.students);

    const formattedSem = Object.entries(semMap)
      .map(([semester, count]) => ({ semester, count }))
      .sort((a, b) => a.semester.localeCompare(b.semester));

    const presentCount = attendance.filter((a) => a.status === 'Present').length;
    const rate = attendance.length
      ? Math.round((presentCount / attendance.length) * 100)
      : 100;

    return {
      deptData: formattedDept,
      semesterData: formattedSem,
      attendanceRate: rate,
    };
  }, [students, attendance]);

  const animatedStudents = useCountUp(students.length);
  const animatedDepts = useCountUp(deptData.length);
  const animatedFaculty = useCountUp(faculties.length);
  const animatedAttendance = useCountUp(attendanceRate);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Keyframe Animations for VFX */}
      <style>{`
        @keyframes fadeSlideUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.06); }
        }
        .animate-card {
          opacity: 0;
          animation: fadeSlideUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-orb {
          animation: pulseGlow 7s ease-in-out infinite;
        }
      `}</style>

      {/* Ambient Cybernetic Background Glows */}
      <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px] animate-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px] animate-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      {/* Header Section */}
      <div
        className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 animate-card"
        style={{ animationDelay: '0ms' }}
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
              Live Institutional Telemetry
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Admin Analytics
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time enrollment metrics, departmental distribution, and campus insights
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalyticsData(true)}
          className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-blue-500/40 text-sm font-bold text-slate-200 backdrop-blur-xl transition-all duration-300 cursor-pointer shadow-lg"
        >
          <span className={refreshing ? 'animate-spin inline-block' : ''}>↻</span>
          {refreshing ? 'Syncing...' : 'Refresh Data'}
        </button>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {[
          {
            label: 'Total Students',
            value: animatedStudents,
            suffix: '',
            tag: 'Active Enrolled',
            accent: 'from-blue-500 to-cyan-400',
            textGlow: 'text-blue-400',
            borderHover: 'hover:border-blue-500/40',
            delay: '80ms',
          },
          {
            label: 'Departments',
            value: animatedDepts,
            suffix: '',
            tag: 'Academic Branches',
            accent: 'from-emerald-400 to-teal-500',
            textGlow: 'text-emerald-400',
            borderHover: 'hover:border-emerald-500/40',
            delay: '160ms',
          },
          {
            label: 'Faculty Strength',
            value: animatedFaculty,
            suffix: '',
            tag: 'Teaching Staff',
            accent: 'from-purple-500 to-pink-500',
            textGlow: 'text-purple-400',
            borderHover: 'hover:border-purple-500/40',
            delay: '240ms',
          },
          {
            label: 'Attendance Index',
            value: animatedAttendance,
            suffix: '%',
            tag: 'Overall Presence',
            accent: 'from-amber-400 to-orange-500',
            textGlow: 'text-amber-400',
            borderHover: 'hover:border-amber-500/40',
            delay: '320ms',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{ animationDelay: kpi.delay }}
            className={`animate-card group relative overflow-hidden rounded-3xl border border-white/10 ${kpi.borderHover} bg-slate-900/60 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/40`}
          >
            {/* Top gradient accent line */}
            <div
              className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${kpi.accent} opacity-70 group-hover:opacity-100 transition-opacity`}
            />
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                {kpi.label}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/[0.05] text-slate-300 border border-white/10">
                {kpi.tag}
              </span>
            </div>
            <p className={`text-4xl font-black tracking-tight ${kpi.textGlow}`}>
              {loading ? '—' : `${kpi.value}${kpi.suffix}`}
            </p>
          </div>
        ))}
      </div>

      {/* Main Visualization Grid */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Chart: Department Distribution */}
        <div
          style={{ animationDelay: '400ms' }}
          className="animate-card lg:col-span-5 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 md:p-8 flex flex-col justify-between shadow-xl"
        >
          <div>
            <h2 className="text-xl font-black text-white">Department Distribution</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Proportional student share across branches
            </p>
          </div>

          <div className="relative h-72 w-full my-4">
            {deptData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No student data available
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deptData}
                      dataKey="students"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={68}
                      outerRadius={102}
                      paddingAngle={deptData.length > 1 ? 5 : 0}
                      stroke="rgba(15, 23, 42, 0.9)"
                      strokeWidth={3}
                      animationBegin={200}
                      animationDuration={1100}
                    >
                      {deptData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Donut Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-white">
                    {students.length}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    Enrolled
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Interactive Pill Legend */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
            {deptData.map((d, idx) => (
              <div
                key={d.name}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                />
                <span className="text-slate-200">{d.name}</span>
                <span className="text-slate-400">({d.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>

        {/* Gradient Bar Chart: Department Strength */}
        <div
          style={{ animationDelay: '480ms' }}
          className="animate-card lg:col-span-7 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6 md:p-8 flex flex-col justify-between shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-black text-white">Department Strength</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Headcount comparison by academic department
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
              2026–27 Cohort
            </span>
          </div>

          <div className="h-72 w-full">
            {deptData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No department records found
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deptData}
                  margin={{ top: 12, right: 16, left: -16, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="barCyberGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.35} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="rgba(148, 163, 184, 0.12)"
                  />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#cbd5e1', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: 'rgba(59, 130, 246, 0.08)', radius: 12 }}
                  />
                  <Bar
                    dataKey="students"
                    name="Students"
                    fill="url(#barCyberGrad)"
                    radius={[12, 12, 4, 4]}
                    maxBarSize={56}
                    animationDuration={1100}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Animated Progress Breakdown Footer */}
          <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
            {deptData.map((d, idx) => (
              <div key={d.name}>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-300">{d.name} Department</span>
                  <span className="text-slate-400">
                    {d.students} {d.students === 1 ? 'Student' : 'Students'} • {d.percentage}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${d.percentage}%`,
                      backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Semester Cohort Strip */}
      {semesterData.length > 0 && (
        <div
          style={{ animationDelay: '560ms' }}
          className="animate-card relative z-10 mt-6 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-6"
        >
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-4">
            Semester-Wise Enrollment Breakdown
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {semesterData.map((item) => (
              <div
                key={item.semester}
                className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 text-center hover:border-cyan-500/40 transition-colors"
              >
                <p className="text-xs font-bold text-slate-400">{item.semester}</p>
                <p className="text-2xl font-black text-cyan-400 mt-1">{item.count}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminAnalytics;