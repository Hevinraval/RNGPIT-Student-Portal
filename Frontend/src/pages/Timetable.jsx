import React, { useEffect, useMemo, useState } from 'react';
import API from '../utils/axios';

const DAYS_ORDER = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const DAY_COLORS = {
  Monday: 'from-cyan-400 to-blue-500 text-cyan-300 border-cyan-500/35 bg-cyan-500/15',
  Tuesday: 'from-indigo-400 to-purple-500 text-indigo-300 border-indigo-500/35 bg-indigo-500/15',
  Wednesday: 'from-emerald-400 to-teal-500 text-emerald-300 border-emerald-500/35 bg-emerald-500/15',
  Thursday: 'from-amber-400 to-orange-500 text-amber-300 border-amber-500/35 bg-amber-500/15',
  Friday: 'from-pink-400 to-rose-500 text-pink-300 border-pink-500/35 bg-pink-500/15',
  Saturday: 'from-violet-400 to-fuchsia-500 text-violet-300 border-violet-500/35 bg-violet-500/15',
};

function Timetable() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [search, setSearch] = useState('');

  const todayName = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { weekday: 'long' });
  }, []);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const [ttRes, subRes, facRes] = await Promise.all([
          API.get('/timetables/all').catch(() => API.get('/timetables')),
          API.get('/subjects/all').catch(() => ({ data: [] })),
          API.get('/faculty/all').catch(() => ({ data: [] })),
        ]);

        const rawList =
          ttRes.data?.timetables ||
          ttRes.data?.timetable ||
          ttRes.data?.data ||
          (Array.isArray(ttRes.data) ? ttRes.data : []);

        const subjects = subRes.data?.subjects || subRes.data || [];
        const faculties = facRes.data?.faculty || facRes.data?.faculties || facRes.data || [];

        const subjectMap = new Map(
          (Array.isArray(subjects) ? subjects : []).map((s) => [
            String(s._id),
            s.code ? `${s.name} (${s.code})` : s.name,
          ])
        );

        const facultyMap = new Map(
          (Array.isArray(faculties) ? faculties : []).map((f) => [String(f._id), f.name])
        );

        const resolveSubject = (val) => {
          if (!val) return '';
          if (typeof val === 'object') {
            return val.code ? `${val.name} (${val.code})` : val.name || '';
          }
          return subjectMap.get(String(val)) || String(val);
        };

        const resolveFaculty = (val) => {
          if (!val) return '';
          if (typeof val === 'object') return val.name || '';
          return facultyMap.get(String(val)) || String(val);
        };

        const normalizeEntry = (entry, parent = {}, idx = 0) => {
          const day =
            entry.day ||
            entry.dayOfWeek ||
            parent.day ||
            parent.dayOfWeek ||
            'Monday';

          const start = entry.startTime || entry.from || '';
          const end = entry.endTime || entry.to || '';
          const time =
            entry.time ||
            entry.timeSlot ||
            (start && end ? `${start} - ${end}` : start || end || 'Scheduled');

          const subject =
            resolveSubject(entry.subject) ||
            entry.subjectName ||
            resolveSubject(parent.subject) ||
            'Lecture';

          const faculty =
            resolveFaculty(entry.faculty) ||
            entry.facultyName ||
            entry.teacher ||
            resolveFaculty(parent.faculty) ||
            'TBA';

          const room =
            entry.room ||
            entry.roomNumber ||
            entry.classroom ||
            parent.room ||
            '—';

          const department = entry.department || parent.department || '';
          const semester = entry.semester || parent.semester || '';

          return {
            id: entry._id || `${parent._id || 'tt'}-${idx}`,
            day: day.charAt(0).toUpperCase() + day.slice(1).toLowerCase(),
            time,
            subject,
            faculty,
            room,
            department,
            semester,
          };
        };

        // Flatten nested schedule/slots arrays if present
        const flattened = [];
        (Array.isArray(rawList) ? rawList : []).forEach((doc, docIdx) => {
          const nested = doc.schedule || doc.slots || doc.entries || doc.lectures;
          if (Array.isArray(nested) && nested.length > 0) {
            nested.forEach((item, subIdx) => {
              flattened.push(normalizeEntry(item, doc, `${docIdx}-${subIdx}`));
            });
          } else {
            // Check if document stores day-keyed arrays (e.g., doc.Monday, doc.monday)
            let foundDayKey = false;
            DAYS_ORDER.forEach((d) => {
              const dayArr = doc[d] || doc[d.toLowerCase()];
              if (Array.isArray(dayArr)) {
                foundDayKey = true;
                dayArr.forEach((item, subIdx) => {
                  flattened.push(
                    normalizeEntry({ ...item, day: d }, doc, `${docIdx}-${d}-${subIdx}`)
                  );
                });
              }
            });

            if (!foundDayKey) {
              flattened.push(normalizeEntry(doc, {}, docIdx));
            }
          }
        });

        // Sort chronologically by weekday
        flattened.sort((a, b) => {
          const idxA = DAYS_ORDER.indexOf(a.day);
          const idxB = DAYS_ORDER.indexOf(b.day);
          return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
        });

        setSlots(flattened);
      } catch (err) {
        console.error('Error loading timetable:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, []);

  const filteredSlots = useMemo(() => {
    const q = search.toLowerCase().trim();
    return slots.filter((slot) => {
      const matchesDay =
        selectedDay === 'ALL' || slot.day.toLowerCase() === selectedDay.toLowerCase();
      const matchesQuery =
        !q ||
        slot.subject.toLowerCase().includes(q) ||
        slot.faculty.toLowerCase().includes(q) ||
        slot.room.toLowerCase().includes(q) ||
        slot.day.toLowerCase().includes(q);
      return matchesDay && matchesQuery;
    });
  }, [slots, selectedDay, search]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Class Schedule...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes ttFadeUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(18px, -16px) scale(1.07); opacity: 0.55; }
        }
        .tt-reveal {
          opacity: 0;
          animation: ttFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .tt-orb {
          animation: orbDrift 8s ease-in-out infinite;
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px] tt-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] tt-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 tt-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                Academic Schedule • Weekly Roster
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Class Timetable
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              View weekly lecture timings, assigned faculty, and classroom allocations.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Today&apos;s Day
            </p>
            <p className="text-lg font-black text-cyan-400">{todayName}</p>
          </div>
        </div>

        {/* Day Filter Pills & Search Toolbar */}
        <div
          className="tt-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ animationDelay: '90ms' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDay('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                selectedDay === 'ALL'
                  ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-300'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              All Days ({slots.length})
            </button>

            {DAYS_ORDER.map((day) => {
              const isToday = day.toLowerCase() === todayName.toLowerCase();
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-blue-600/25 border-blue-500/60 text-blue-300'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{day.slice(0, 3)}</span>
                  {isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Today" />
                  )}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subject, faculty, or room..."
            className="w-full lg:w-72 rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 px-4 py-2 text-xs text-white placeholder-slate-500 outline-none transition-all"
          />
        </div>

        {/* Glassmorphic Timetable Table */}
        <div
          className="tt-reveal relative rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl shadow-cyan-950/20"
          style={{ animationDelay: '170ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 opacity-85" />

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  <th className="py-4 px-6">Day</th>
                  <th className="py-4 px-6">Time</th>
                  <th className="py-4 px-6">Subject</th>
                  <th className="py-4 px-6">Faculty</th>
                  <th className="py-4 px-6 text-right">Room</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {filteredSlots.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400 text-sm">
                      No timetable entries scheduled for this selection.
                    </td>
                  </tr>
                ) : (
                  filteredSlots.map((slot) => {
                    const isToday = slot.day.toLowerCase() === todayName.toLowerCase();
                    const dayBadge =
                      DAY_COLORS[slot.day] ||
                      'text-cyan-300 border-cyan-500/35 bg-cyan-500/15';

                    return (
                      <tr
                        key={slot.id}
                        className={`group transition-colors duration-200 ${
                          isToday
                            ? 'bg-cyan-500/[0.05] hover:bg-cyan-500/[0.09]'
                            : 'hover:bg-blue-500/[0.05]'
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className={`px-3 py-1 rounded-xl border text-xs font-bold ${dayBadge}`}
                            >
                              {slot.day}
                            </span>
                            {isToday && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                Today
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-6 font-mono text-xs text-slate-300">
                          {slot.time}
                        </td>

                        <td className="py-4 px-6">
                          <p className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                            {slot.subject}
                          </p>
                          {(slot.department || slot.semester) && (
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {slot.department}
                              {slot.department && slot.semester ? ' • ' : ''}
                              {slot.semester ? `Sem ${slot.semester}` : ''}
                            </p>
                          )}
                        </td>

                        <td className="py-4 px-6 text-sm font-medium text-slate-300">
                          {slot.faculty}
                        </td>

                        <td className="py-4 px-6 text-right">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-white/[0.04] border border-white/10 font-mono text-xs font-bold text-slate-300">
                            {slot.room}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Timetable;