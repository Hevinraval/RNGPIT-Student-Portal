import React, { useEffect, useMemo, useState } from 'react';
import API from '../utils/axios';

const PRIORITY_STYLES = {
  Urgent: {
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/45 shadow-sm shadow-rose-500/20',
    bar: 'from-rose-500 via-red-500 to-orange-500',
    cardBorder: 'border-rose-500/30 hover:border-rose-400/60',
    dot: 'bg-rose-400 animate-ping',
  },
  High: {
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    bar: 'from-orange-500 via-amber-500 to-yellow-400',
    cardBorder: 'border-orange-500/25 hover:border-orange-400/55',
    dot: 'bg-orange-400',
  },
  Medium: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    bar: 'from-blue-500 via-indigo-500 to-cyan-400',
    cardBorder: 'border-white/10 hover:border-blue-500/45',
    dot: 'bg-amber-400',
  },
  Low: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    bar: 'from-emerald-400 via-teal-500 to-cyan-500',
    cardBorder: 'border-white/10 hover:border-emerald-500/45',
    dot: 'bg-emerald-400',
  },
};

function Notices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/notices/all').catch(() => API.get('/notices'));
      const rawList =
        response.data?.notices ||
        response.data?.data ||
        (Array.isArray(response.data) ? response.data : []);

      // Show notices targeted at 'All' or 'Student'
      const studentVisible = (Array.isArray(rawList) ? rawList : []).filter((n) => {
        const audience = (n.targetAudience || n.audience || 'All').toLowerCase();
        return audience === 'all' || audience === 'student' || audience === 'students';
      });

      setNotices(studentVisible);
    } catch (err) {
      console.error('Notices Fetch Error:', err);
      setError(err.response?.data?.message || 'Failed to load campus announcements.');
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set(
      notices.map((n) => (n.category || 'General').trim()).filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [notices]);

  const filteredNotices = useMemo(() => {
    const q = search.toLowerCase().trim();
    return notices.filter((n) => {
      const cat = (n.category || 'General').trim();
      const body = (n.content || n.description || n.message || '').toLowerCase();
      const title = (n.title || '').toLowerCase();

      const matchesCat =
        categoryFilter === 'ALL' || cat.toLowerCase() === categoryFilter.toLowerCase();
      const matchesQuery = !q || title.includes(q) || body.includes(q) || cat.toLowerCase().includes(q);

      return matchesCat && matchesQuery;
    });
  }, [notices, search, categoryFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Campus Bulletins...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes stuNotFadeUp {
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
        .stu-not-reveal {
          opacity: 0;
          animation: stuNotFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .stu-not-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .stu-not-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .stu-not-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] stu-not-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-[130px] stu-not-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 stu-not-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                Campus Notice Board • Official Updates
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Notices &amp; Announcements
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Stay informed on examination schedules, fee deadlines, academic circulars, and campus events.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Circulars
            </p>
            <p className="text-lg font-black text-blue-400">
              {notices.length} {notices.length === 1 ? 'Notice' : 'Notices'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-sm font-semibold text-rose-300">
            {error}
          </div>
        )}

        {/* Search & Category Filter Toolbar */}
        {notices.length > 0 && (
          <div
            className="stu-not-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ animationDelay: '90ms' }}
          >
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices by title or keyword..."
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-blue-600/25 border-blue-500/60 text-blue-300'
                        : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat === 'ALL' ? 'All Categories' : cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Notices Feed */}
        <div className="space-y-5">
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice, idx) => {
              const priority = notice.priority || 'Medium';
              const pStyle = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
              const bodyText =
                notice.content || notice.description || notice.message || '';
              const postedDate = notice.createdAt || notice.date;

              return (
                <div
                  key={notice._id || idx}
                  style={{ animationDelay: `${140 + idx * 55}ms` }}
                  className={`stu-not-reveal stu-not-shimmer group relative overflow-hidden rounded-3xl border ${pStyle.cardBorder} bg-slate-900/65 backdrop-blur-2xl p-6 md:p-7 shadow-2xl shadow-blue-950/20 transition-all duration-300 hover:-translate-y-1`}
                >
                  {/* Priority Top Gradient Bar */}
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${pStyle.bar} opacity-85`}
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <h2 className="text-2xl font-black text-white group-hover:text-blue-300 transition-colors">
                      {notice.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                      <span className="px-3.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/35 text-xs font-bold uppercase tracking-wider">
                        {notice.category || 'General'}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${pStyle.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
                        {priority}
                      </span>
                    </div>
                  </div>

                  {bodyText && (
                    <p className="text-slate-300/90 text-sm md:text-base leading-relaxed whitespace-pre-line">
                      {bodyText}
                    </p>
                  )}

                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Audience:{' '}
                      <strong className="text-slate-200">
                        {notice.targetAudience || notice.audience || 'All'}
                      </strong>
                    </span>
                    <span className="font-mono text-slate-400">
                      {postedDate
                        ? `Posted on ${new Date(postedDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}`
                        : 'Recent Announcement'}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="stu-not-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-12 text-center shadow-2xl">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-2xl">
                📢
              </div>
              <h2 className="text-2xl font-black text-slate-300">No Notices Found</h2>
              <p className="text-slate-400 text-sm mt-1">
                There are no active announcements matching your filter right now.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notices;