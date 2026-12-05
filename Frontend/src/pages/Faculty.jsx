import React, { useEffect, useMemo, useState } from 'react';
import API from '../utils/axios';

function Faculty() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  useEffect(() => {
    fetchFaculty();
  }, []);

  const fetchFaculty = async () => {
    setLoading(true);
    setError('');

    const endpoints = ['/faculty/all', '/faculty', '/faculties/all', '/faculties'];
    let lastError = null;

    for (const url of endpoints) {
      try {
        const response = await API.get(url);
        const list =
          response.data?.faculty ||
          response.data?.faculties ||
          response.data?.data ||
          (Array.isArray(response.data) ? response.data : []);

        setFaculty(Array.isArray(list) ? list : []);
        setLoading(false);
        return;
      } catch (err) {
        lastError = err;
        // Stop retrying if unauthorized/forbidden so we show the exact permission error
        if (err.response?.status === 401 || err.response?.status === 403) {
          break;
        }
      }
    }

    console.error('Faculty Fetch Error:', lastError);
    const status = lastError?.response?.status;
    const serverMsg = lastError?.response?.data?.message;

    if (status === 403) {
      setError('Access denied (403): Remove admin-only restriction from GET /api/faculty route.');
    } else {
      setError(serverMsg || 'Failed to load faculty directory');
    }
    setLoading(false);
  };

  const departments = useMemo(() => {
    const set = new Set(
      faculty
        .map((f) => (f.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [faculty]);

  const filteredFaculty = useMemo(() => {
    const q = search.toLowerCase().trim();
    return faculty.filter((item) => {
      const dept = (item.department || '').trim().toUpperCase();
      const matchesDept = deptFilter === 'ALL' || dept === deptFilter;
      const matchesQuery =
        !q ||
        (item.name || '').toLowerCase().includes(q) ||
        (item.designation || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [faculty, search, deptFilter]);

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'FC').toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Faculty Directory...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes facFadeUp {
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
        .fac-reveal {
          opacity: 0;
          animation: facFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .fac-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .fac-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .fac-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-[130px] fac-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px] fac-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 fac-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                Academic Mentors • RNGPIT Faculty
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Faculty Directory
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Connect with department professors, course coordinators, and academic advisors.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Faculty
            </p>
            <p className="text-lg font-black text-indigo-400">
              {faculty.length} {faculty.length === 1 ? 'Member' : 'Members'}
            </p>
          </div>
        </div>

        {/* Error Banner with Retry Button */}
        {error && (
          <div className="mb-6 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-300 px-5 py-4 text-sm font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchFaculty}
              className="self-start sm:self-auto px-4 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/40 text-xs font-bold text-white transition-all cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Search & Department Filter Toolbar */}
        <div
          className="fac-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ animationDelay: '90ms' }}
        >
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search faculty by name, designation, or email..."
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {departments.map((dept) => {
              const active = deptFilter === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDeptFilter(dept)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600/25 border-indigo-500/60 text-indigo-300'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {dept === 'ALL' ? 'All Departments' : dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Faculty Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredFaculty.length > 0 ? (
            filteredFaculty.map((item, idx) => (
              <div
                key={item._id || idx}
                style={{ animationDelay: `${140 + idx * 55}ms` }}
                className="fac-reveal fac-shimmer group relative overflow-hidden rounded-3xl border border-white/10 hover:border-indigo-500/45 bg-slate-900/65 backdrop-blur-2xl p-6 shadow-2xl shadow-indigo-950/20 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
              >
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 opacity-80" />

                <div>
                  <div className="flex items-center gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/40 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl p-[2px] bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shrink-0">
                        <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-base font-black text-white">
                          {getInitials(item.name)}
                        </div>
                      </div>
                    )}

                    <div className="min-w-0">
                      <h2 className="text-xl font-black text-white truncate group-hover:text-indigo-300 transition-colors">
                        {item.name}
                      </h2>
                      <p className="text-indigo-400 text-xs font-bold uppercase tracking-wider mt-0.5">
                        {item.designation || 'Faculty Member'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 space-y-2.5 text-sm text-slate-300">
                    <p className="flex items-center gap-2.5 truncate">
                      <span className="text-indigo-400">📧</span>
                      <span className="truncate">{item.email || 'Not provided'}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <span className="text-cyan-400">🏢</span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-xs font-bold text-cyan-300">
                        {item.department || 'General'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-12 text-center">
              <h2 className="text-2xl font-black text-slate-300">No Faculty Found</h2>
              <p className="text-xs text-slate-500 mt-1">
                No faculty members match the current filter or backend records are empty.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Faculty;