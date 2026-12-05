import React, { useEffect, useMemo, useState } from 'react';
import API from '../utils/axios';

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [subjectsMap, setSubjectsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    setLoading(true);
    setError('');

    try {
      const [assignRes, subRes] = await Promise.all([
        API.get('/assignments/all').catch(() => API.get('/assignments')),
        API.get('/subjects/all').catch(() => ({ data: [] })),
      ]);

      const rawAssignments =
        assignRes.data?.assignments ||
        assignRes.data?.data ||
        (Array.isArray(assignRes.data) ? assignRes.data : []);

      const subList = subRes.data?.subjects || subRes.data || [];
      const map = {};
      if (Array.isArray(subList)) {
        subList.forEach((s) => {
          map[String(s._id)] = s.code ? `${s.name} (${s.code})` : s.name;
        });
      }

      setSubjectsMap(map);
      setAssignments(Array.isArray(rawAssignments) ? rawAssignments : []);
    } catch (err) {
      console.error('Error loading assignments:', err);
      setError(err.response?.data?.message || 'Failed to load active assignments.');
    } finally {
      setLoading(false);
    }
  };

  const resolveSubject = (subField) => {
    if (!subField) return 'General';
    if (typeof subField === 'object') {
      return subField.code
        ? `${subField.name} (${subField.code})`
        : subField.name || subField.code || 'General';
    }
    return subjectsMap[String(subField)] || String(subField);
  };

  const getDeadlineMeta = (dueDate) => {
    if (!dueDate) {
      return {
        state: 'OPEN',
        label: 'No Deadline',
        badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
        border: 'border-white/10 hover:border-blue-500/45',
        bar: 'from-blue-500 via-indigo-500 to-cyan-400',
        dot: 'bg-blue-400',
      };
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const diffDays = Math.round((due - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        state: 'OVERDUE',
        label: `Overdue by ${Math.abs(diffDays)}d`,
        badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
        border: 'border-rose-500/25 hover:border-rose-400/55',
        bar: 'from-rose-500 via-red-500 to-orange-500',
        dot: 'bg-rose-400',
      };
    }

    if (diffDays === 0) {
      return {
        state: 'UPCOMING',
        label: 'Due Today',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/45',
        border: 'border-amber-500/30 hover:border-amber-400/60',
        bar: 'from-amber-400 via-orange-500 to-rose-500',
        dot: 'bg-amber-400 animate-ping',
      };
    }

    if (diffDays <= 3) {
      return {
        state: 'UPCOMING',
        label: `Due in ${diffDays} day${diffDays === 1 ? '' : 's'}`,
        badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
        border: 'border-amber-500/25 hover:border-amber-400/55',
        bar: 'from-amber-400 via-yellow-400 to-cyan-400',
        dot: 'bg-amber-400',
      };
    }

    return {
      state: 'UPCOMING',
      label: `Due in ${diffDays} days`,
      badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
      border: 'border-white/10 hover:border-cyan-500/45',
      bar: 'from-cyan-400 via-blue-500 to-indigo-500',
      dot: 'bg-emerald-400',
    };
  };

  const subjectOptions = useMemo(() => {
    const set = new Set(assignments.map((a) => resolveSubject(a.subject)));
    return ['ALL', ...Array.from(set)];
  }, [assignments, subjectsMap]);

  const stats = useMemo(() => {
    let upcoming = 0;
    let overdue = 0;
    assignments.forEach((a) => {
      const meta = getDeadlineMeta(a.dueDate);
      if (meta.state === 'OVERDUE') overdue += 1;
      else upcoming += 1;
    });
    return { total: assignments.length, upcoming, overdue };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = search.toLowerCase().trim();
    return assignments.filter((item) => {
      const subName = resolveSubject(item.subject);
      const meta = getDeadlineMeta(item.dueDate);

      const matchesSubject = subjectFilter === 'ALL' || subName === subjectFilter;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'UPCOMING' && meta.state !== 'OVERDUE') ||
        (statusFilter === 'OVERDUE' && meta.state === 'OVERDUE');
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q) ||
        subName.toLowerCase().includes(q);

      return matchesSubject && matchesStatus && matchesQuery;
    });
  }, [assignments, search, statusFilter, subjectFilter, subjectsMap]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Coursework &amp; Deadlines...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes asgFadeUp {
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
        .asg-reveal {
          opacity: 0;
          animation: asgFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .asg-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .asg-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .asg-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] asg-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-500/15 blur-[130px] asg-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header + Quick Telemetry */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 asg-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                Coursework Hub • Submission Tracker
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Assignments
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Track active lab tasks, project deliverables, and strict submission deadlines.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 self-start md:self-auto">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Tasks
              </p>
              <p className="text-xl font-black text-cyan-400">{stats.upcoming}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Past Due
              </p>
              <p className="text-xl font-black text-rose-400">{stats.overdue}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-sm font-semibold text-rose-300">
            {error}
          </div>
        )}

        {/* Filter & Search Toolbar */}
        {assignments.length > 0 && (
          <div
            className="asg-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            style={{ animationDelay: '90ms' }}
          >
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: 'ALL', label: `All (${stats.total})` },
                { key: 'UPCOMING', label: `Upcoming (${stats.upcoming})` },
                { key: 'OVERDUE', label: `Overdue (${stats.overdue})` },
              ].map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-blue-600/25 border-blue-500/60 text-blue-300'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="rounded-xl bg-slate-950/85 border border-white/10 focus:border-blue-500 px-3.5 py-2 text-xs font-bold text-slate-300 outline-none cursor-pointer"
              >
                {subjectOptions.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub === 'ALL' ? 'All Subjects' : sub}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search assignment title..."
                className="w-full sm:w-64 rounded-xl bg-slate-950/85 border border-white/10 focus:border-blue-500/60 px-4 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>
          </div>
        )}

        {/* Assignments Grid */}
        {filteredAssignments.length === 0 ? (
          <div className="asg-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-12 text-center shadow-2xl">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-2xl">
              📝
            </div>
            <h2 className="text-2xl font-black text-slate-300">No Active Assignments</h2>
            <p className="text-slate-400 text-sm mt-1">
              No assignments match your current filter or none have been posted yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredAssignments.map((item, idx) => {
              const subjectLabel = resolveSubject(item.subject);
              const meta = getDeadlineMeta(item.dueDate);

              return (
                <div
                  key={item._id || idx}
                  style={{ animationDelay: `${140 + idx * 55}ms` }}
                  className={`asg-reveal asg-shimmer group relative overflow-hidden rounded-3xl border ${meta.border} bg-slate-900/65 backdrop-blur-2xl p-6 md:p-7 shadow-2xl shadow-blue-950/20 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1`}
                >
                  {/* Urgency Top Gradient Rim */}
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${meta.bar} opacity-85`}
                  />

                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <h2 className="text-xl md:text-2xl font-black text-white group-hover:text-cyan-300 transition-colors">
                        {item.title}
                      </h2>
                      <span className="shrink-0 text-xs font-bold px-3.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/35">
                        {subjectLabel}
                      </span>
                    </div>

                    <p className="text-slate-300/90 text-sm mt-3 leading-relaxed whitespace-pre-line">
                      {item.description || 'No additional instructions provided.'}
                    </p>
                  </div>

                  {/* Deadline Footer Bar */}
                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-400">
                      Due Date:{' '}
                      <span className="font-mono font-bold text-amber-300">
                        {item.dueDate
                          ? new Date(item.dueDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Open'}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${meta.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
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

export default Assignments;