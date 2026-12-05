import React, { useEffect, useMemo, useState } from 'react';
import API from '../utils/axios';

const STATUS_META = {
  Present: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    border: 'border-emerald-500/25 hover:border-emerald-400/55',
    bar: 'from-emerald-400 to-cyan-400',
    dot: 'bg-emerald-400',
  },
  Absent: {
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    border: 'border-rose-500/25 hover:border-rose-400/55',
    bar: 'from-rose-500 to-orange-400',
    dot: 'bg-rose-400',
  },
  Late: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    border: 'border-amber-500/25 hover:border-amber-400/55',
    bar: 'from-amber-400 to-yellow-300',
    dot: 'bg-amber-400',
  },
};

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [subjectsMap, setSubjectsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    setLoading(true);
    setError('');

    try {
      const stored =
        localStorage.getItem('user') ||
        localStorage.getItem('student') ||
        localStorage.getItem('userInfo');
      let currentUser = stored ? JSON.parse(stored) : null;

      if (!currentUser?._id && !currentUser?.id) {
        const meRes = await API.get('/auth/me').catch(() => ({ data: null }));
        currentUser = meRes.data?.user || meRes.data?.student || meRes.data;
      }

      const studentId = String(currentUser?._id || currentUser?.id || '');
      const userRoll = String(
        currentUser?.rollNumber || currentUser?.enrollmentNo || ''
      )
        .toLowerCase()
        .trim();
      const userEmail = String(currentUser?.email || '').toLowerCase().trim();
      const userName = String(currentUser?.name || '').toLowerCase().trim();

      const [subRes, stuAttRes] = await Promise.all([
        API.get('/subjects/all').catch(() => ({ data: [] })),
        studentId
          ? API.get(`/attendance/student/${studentId}`).catch(() =>
              API.get('/attendance/my').catch(() => null)
            )
          : API.get('/attendance/my').catch(() => null),
      ]);

      const subList = subRes?.data?.subjects || subRes?.data || [];
      const map = {};
      if (Array.isArray(subList)) {
        subList.forEach((s) => {
          map[String(s._id)] = s.code ? `${s.name} (${s.code})` : s.name;
        });
      }
      setSubjectsMap(map);

      let fetched =
        stuAttRes?.data?.attendance ||
        stuAttRes?.data?.records ||
        stuAttRes?.data?.data ||
        (Array.isArray(stuAttRes?.data) ? stuAttRes.data : []);

      // Fallback: fetch all attendance logs and match by ID, Roll/Enrollment No, Email, or Name
      if (!Array.isArray(fetched) || fetched.length === 0) {
        const allRes = await API.get('/attendance/all').catch(() =>
          API.get('/attendance').catch(() => null)
        );
        const allList =
          allRes?.data?.attendance ||
          allRes?.data?.records ||
          allRes?.data?.data ||
          (Array.isArray(allRes?.data) ? allRes.data : []);

        if (Array.isArray(allList)) {
          fetched = allList.filter((rec) => {
            const stu = rec.student || rec.studentId || {};
            const rStuId = String(
              typeof stu === 'object' ? stu._id || stu.id || '' : stu
            );
            const rRoll = String(stu.rollNumber || stu.enrollmentNo || '')
              .toLowerCase()
              .trim();
            const rEmail = String(stu.email || '').toLowerCase().trim();
            const rName = String(stu.name || '').toLowerCase().trim();

            return (
              (studentId && rStuId === studentId) ||
              (userRoll && rRoll && rRoll === userRoll) ||
              (userEmail && rEmail && rEmail === userEmail) ||
              (userName && rName && rName === userName)
            );
          });
        }
      }

      const sorted = (Array.isArray(fetched) ? fetched : []).sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
      );
      setAttendance(sorted);
    } catch (err) {
      console.error('Attendance fetch error:', err);
      setError(err.response?.data?.message || 'Failed to load attendance report.');
    } finally {
      setLoading(false);
    }
  };

  const resolveSubject = (subField) => {
    if (!subField) return 'General Lecture';
    if (typeof subField === 'object') {
      return subField.code
        ? `${subField.name} (${subField.code})`
        : subField.name || 'General Lecture';
    }
    return subjectsMap[String(subField)] || String(subField);
  };

  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;

    attendance.forEach((item) => {
      const st = (item.status || 'Present').toLowerCase();
      if (st === 'present') present += 1;
      else if (st === 'absent') absent += 1;
      else if (st === 'late') late += 1;
    });

    const total = attendance.length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, absent, late, percentage };
  }, [attendance]);

  const subjectOptions = useMemo(() => {
    const set = new Set(attendance.map((item) => resolveSubject(item.subject)));
    return ['ALL', ...Array.from(set)];
  }, [attendance, subjectsMap]);

  const filteredAttendance = useMemo(() => {
    return attendance.filter((item) => {
      const st = item.status || 'Present';
      const subName = resolveSubject(item.subject);
      const matchesStatus =
        statusFilter === 'ALL' || st.toLowerCase() === statusFilter.toLowerCase();
      const matchesSubject = subjectFilter === 'ALL' || subName === subjectFilter;
      return matchesStatus && matchesSubject;
    });
  }, [attendance, statusFilter, subjectFilter, subjectsMap]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex flex-col items-center justify-center gap-4 p-6">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Attendance Telemetry...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes stuAttFadeUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(18px, -16px) scale(1.07); opacity: 0.55; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        .stu-att-reveal {
          opacity: 0;
          animation: stuAttFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .stu-att-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .stu-att-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .stu-att-shimmer:hover::after {
          animation: shimmerSweep 0.85s ease-out;
        }
      `}</style>

      {/* Cyber Dot Matrix & Ambient Glow Orbs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-emerald-600/20 blur-[130px] stu-att-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px] stu-att-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 stu-att-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                Student Portal • Presence Analytics
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Attendance Report
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Track subject-wise lecture attendance, presence rate, and daily session logs.
            </p>
          </div>

          {attendance.length > 0 && (
            <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-5 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Overall Attendance
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span
                  className={`text-2xl font-black ${
                    stats.percentage >= 75 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {stats.percentage}%
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  ({stats.percentage >= 75 ? 'Eligible' : 'Below 75%'})
                </span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-sm font-semibold text-rose-300">
            {error}
          </div>
        )}

        {/* Telemetry Summary Cards */}
        {attendance.length > 0 && (
          <div
            className="stu-att-reveal grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
            style={{ animationDelay: '70ms' }}
          >
            <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Lectures
              </p>
              <p className="text-2xl font-black text-white mt-1">{stats.total}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Present
              </p>
              <p className="text-2xl font-black text-emerald-400 mt-1">{stats.present}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Absent
              </p>
              <p className="text-2xl font-black text-rose-400 mt-1">{stats.absent}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Presence Bar
                </p>
                <span className="text-xs font-black text-cyan-300">{stats.percentage}%</span>
              </div>
              <div className="mt-2.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    stats.percentage >= 75
                      ? 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                      : 'bg-gradient-to-r from-amber-400 to-rose-500'
                  }`}
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        {attendance.length > 0 && (
          <div
            className="stu-att-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ animationDelay: '130ms' }}
          >
            <div className="flex flex-wrap items-center gap-2">
              {['ALL', 'Present', 'Absent', 'Late'].map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'ALL' ? 'All Logs' : st}
                  </button>
                );
              })}
            </div>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl bg-slate-950/85 border border-white/10 focus:border-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-300 outline-none cursor-pointer"
            >
              {subjectOptions.map((sub) => (
                <option key={sub} value={sub}>
                  {sub === 'ALL' ? 'All Subjects' : sub}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Attendance Records Grid */}
        {filteredAttendance.length === 0 ? (
          <div className="stu-att-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-12 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-2xl">
              📋
            </div>
            <h2 className="text-2xl font-black text-slate-200">No Attendance Records Found</h2>
            <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
              No daily attendance logs have been recorded for your account yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAttendance.map((item, idx) => {
              const status = item.status || 'Present';
              const meta = STATUS_META[status] || STATUS_META.Present;
              const subjectName = resolveSubject(item.subject);

              return (
                <div
                  key={item._id || idx}
                  style={{ animationDelay: `${160 + idx * 45}ms` }}
                  className={`stu-att-reveal stu-att-shimmer group relative overflow-hidden rounded-3xl border ${meta.border} bg-slate-900/65 backdrop-blur-2xl p-6 shadow-xl transition-all duration-300 hover:-translate-y-1`}
                >
                  <div
                    className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${meta.bar} opacity-85`}
                  />

                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h2 className="text-xl font-black text-white group-hover:text-cyan-300 transition-colors">
                      {subjectName}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold shrink-0 ${meta.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                      {status}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <span>Session Date</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {item.date
                        ? new Date(item.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Attendance;