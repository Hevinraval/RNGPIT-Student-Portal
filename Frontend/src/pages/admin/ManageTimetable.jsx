import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_ACCENTS = {
  Monday: 'from-blue-500 to-cyan-400',
  Tuesday: 'from-purple-500 to-indigo-400',
  Wednesday: 'from-emerald-400 to-teal-500',
  Thursday: 'from-amber-400 to-orange-500',
  Friday: 'from-pink-500 to-rose-500',
  Saturday: 'from-cyan-400 to-sky-500',
};

function ManageTimetable() {
  const [rawTimetables, setRawTimetables] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedDay, setSelectedDay] = useState('ALL');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [message, setMessage] = useState({ type: '', text: '' });

  // Add Slot Form State
  const [form, setForm] = useState({
    department: '',
    semester: '',
    academicYear: '',
    day: '',
    startTime: '',
    endTime: '',
    subject: '',
    faculty: '',
    room: '',
  });

  // Edit Modal State
  const [editingSlot, setEditingSlot] = useState(null);
  const [editForm, setEditForm] = useState({
    department: '',
    semester: '',
    academicYear: '',
    day: '',
    startTime: '',
    endTime: '',
    subject: '',
    faculty: '',
    room: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAllData = async () => {
    try {
      const [ttRes, subRes, facRes] = await Promise.all([
        API.get('/timetables/all').catch(() => API.get('/timetables')),
        API.get('/subjects/all').catch(() => ({ data: { subjects: [] } })),
        API.get('/faculties/all').catch(() => ({ data: { faculties: [] } })),
      ]);

      const ttList = ttRes.data.timetables || ttRes.data || [];
      setRawTimetables(Array.isArray(ttList) ? ttList : []);
      setSubjects(subRes.data.subjects || []);
      setFaculties(facRes.data.faculties || facRes.data.faculty || []);
    } catch (err) {
      console.error('Error loading timetables:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load timetable records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Normalize flat or nested schedule documents so every slot renders cleanly
  const normalizedSlots = useMemo(() => {
    const items = [];
    rawTimetables.forEach((doc) => {
      if (Array.isArray(doc.schedule) && doc.schedule.length > 0) {
        doc.schedule.forEach((entry, idx) => {
          items.push({
            _id: doc._id,
            entryKey: `${doc._id}-${idx}`,
            department: (doc.department || 'IT').toUpperCase(),
            semester: doc.semester || 5,
            academicYear: doc.academicYear || '2026-27',
            day: entry.day || doc.day || 'Monday',
            startTime: entry.startTime || doc.startTime || '09:00 AM',
            endTime: entry.endTime || doc.endTime || '10:00 AM',
            subject:
              entry.subject?.name ||
              entry.subjectName ||
              (typeof entry.subject === 'string' ? entry.subject : '') ||
              doc.subject?.name ||
              (typeof doc.subject === 'string' ? doc.subject : 'Lecture Slot'),
            faculty:
              entry.faculty?.name ||
              entry.facultyName ||
              (typeof entry.faculty === 'string' ? entry.faculty : '') ||
              doc.faculty?.name ||
              (typeof doc.faculty === 'string' ? doc.faculty : 'TBA'),
            room: entry.room || doc.room || 'TBA',
          });
        });
      } else {
        items.push({
          _id: doc._id,
          entryKey: doc._id,
          department: (doc.department || '').toUpperCase(),
          semester: doc.semester || '',
          academicYear: doc.academicYear || '',
          day: doc.day || '',
          startTime: doc.startTime || '',
          endTime: doc.endTime || '',
          subject:
            doc.subject?.name ||
            doc.subjectName ||
            (typeof doc.subject === 'string' && doc.subject.trim()
              ? doc.subject
              : 'General Lecture'),
          faculty:
            doc.faculty?.name ||
            doc.facultyName ||
            (typeof doc.faculty === 'string' && doc.faculty.trim()
              ? doc.faculty
              : 'TBA'),
          room: doc.room && doc.room.trim() ? doc.room : 'TBA',
        });
      }
    });
    return items;
  }, [rawTimetables]);

  const departments = useMemo(() => {
    const set = new Set(normalizedSlots.map((s) => s.department).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [normalizedSlots]);

  const filteredSlots = useMemo(() => {
    return normalizedSlots.filter((slot) => {
      const matchesDay = selectedDay === 'ALL' || slot.day === selectedDay;
      const matchesDept = selectedDept === 'ALL' || slot.department === selectedDept;
      return matchesDay && matchesDept;
    });
  }, [normalizedSlots, selectedDay, selectedDept]);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        department: form.department.trim().toUpperCase(),
        semester: Number(form.semester),
        academicYear: form.academicYear.trim(),
        day: form.day,
        startTime: form.startTime.trim(),
        endTime: form.endTime.trim(),
        subject: form.subject.trim(),
        faculty: form.faculty.trim(),
        room: form.room.trim(),
      };

      await API.post('/timetables/add', payload).catch(() =>
        API.post('/timetables', payload)
      );

      setForm((prev) => ({
        ...prev,
        subject: '',
        faculty: '',
        room: '',
      }));
      setMessage({
        type: 'success',
        text: `Scheduled ${payload.subject} on ${payload.day} (${payload.startTime} - ${payload.endTime})!`,
      });
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add timetable slot.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (slot) => {
    setEditingSlot(slot);
    setEditForm({
      department: slot.department || '',
      semester: slot.semester || '',
      academicYear: slot.academicYear || '',
      day: slot.day || '',
      startTime: slot.startTime || '',
      endTime: slot.endTime || '',
      subject: slot.subject === 'General Lecture' ? '' : slot.subject,
      faculty: slot.faculty === 'TBA' ? '' : slot.faculty,
      room: slot.room === 'TBA' ? '' : slot.room,
    });
  };

  const handleUpdateSlot = async (e) => {
    e.preventDefault();
    if (!editingSlot) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        department: editForm.department.trim().toUpperCase(),
        semester: Number(editForm.semester),
        academicYear: editForm.academicYear.trim(),
        day: editForm.day,
        startTime: editForm.startTime.trim(),
        endTime: editForm.endTime.trim(),
        subject: editForm.subject.trim(),
        faculty: editForm.faculty.trim(),
        room: editForm.room.trim(),
      };

      await API.put(`/timetables/update/${editingSlot._id}`, payload).catch(() =>
        API.put(`/timetables/${editingSlot._id}`, payload)
      );

      setEditingSlot(null);
      setMessage({ type: 'success', text: 'Timetable slot updated successfully.' });
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update timetable slot.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/timetables/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/timetables/${deleteTarget._id}`)
      );
      setMessage({ type: 'success', text: 'Timetable slot removed.' });
      setDeleteTarget(null);
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete timetable slot.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes ttFadeUp {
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
        @keyframes modalPop {
          0% { opacity: 0; transform: scale(0.94) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .tt-reveal {
          opacity: 0;
          animation: ttFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .tt-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .tt-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .tt-shimmer:hover::after {
          animation: shimmerSweep 0.85s ease-out;
        }
        .modal-enter {
          animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-[130px] tt-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px] tt-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 tt-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                Administration • Academic Scheduler
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Timetable
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Build weekly lecture schedules, assign faculty rooms, and synchronize class slots.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Active Slots
              </p>
              <p className="text-lg font-black text-indigo-400">
                {normalizedSlots.length} {normalizedSlots.length === 1 ? 'Lecture' : 'Lectures'}
              </p>
            </div>
          </div>
        </div>

        {/* Status Toast */}
        {message.text && (
          <div
            className={`mb-6 rounded-2xl px-4 py-3 text-sm font-medium border backdrop-blur-xl flex items-center justify-between ${
              message.type === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
            }`}
          >
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage({ type: '', text: '' })}
              className="text-xs opacity-75 hover:opacity-100 ml-4 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Glassmorphic Add Timetable Slot Card */}
        <div
          className="tt-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-indigo-950/25"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Schedule Lecture Slot</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Assign department, time window, subject, faculty, and room number
              </p>
            </div>

            {/* Live Slot Preview Badge */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs font-black text-indigo-300">
                {form.day.slice(0, 3).toUpperCase()}
              </span>
              <div className="text-xs">
                <p className="font-bold text-slate-200">
                  {form.subject.trim() || 'Subject Name'}{' '}
                  <span className="text-cyan-400 font-normal">
                    ({form.startTime || '09:00 AM'} – {form.endTime || '10:00 AM'})
                  </span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {(form.department || 'IT').toUpperCase()} • Sem {form.semester || 5} • Room{' '}
                  {form.room.trim() || 'TBA'}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddSlot} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Department
              </label>
              <input
                type="text"
                placeholder="e.g. IT"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Semester
              </label>
              <input
                type="number"
                min="1"
                max="8"
                placeholder="e.g. 5"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Academic Year
              </label>
              <input
                type="text"
                placeholder="e.g. 2026-27"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Day of Week
              </label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Start Time
              </label>
              <input
                type="text"
                placeholder="e.g. 09:00 AM"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                End Time
              </label>
              <input
                type="text"
                placeholder="e.g. 10:00 AM"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Subject
              </label>
              <input
                list="subject-suggestions"
                type="text"
                placeholder="Select or type subject..."
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
              <datalist id="subject-suggestions">
                {subjects.map((sub) => (
                  <option key={sub._id} value={`${sub.name} (${sub.code})`} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Faculty Name
              </label>
              <input
                list="faculty-suggestions"
                type="text"
                placeholder="Select or type faculty..."
                value={form.faculty}
                onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
              <datalist id="faculty-suggestions">
                {faculties.map((fac) => (
                  <option key={fac._id} value={fac.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Room / Lab No.
              </label>
              <input
                type="text"
                placeholder="e.g. Lab-3 or Room 204"
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div className="md:col-span-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="tt-shimmer relative overflow-hidden w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Scheduling Slot...' : '+ Add Timetable Slot'}
              </button>
            </div>
          </form>
        </div>

        {/* Day Filter Bar & View Toggle */}
        <div
          className="tt-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ animationDelay: '180ms' }}
        >
          {/* Day Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', ...DAYS].map((day) => {
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-600/30 border-indigo-500/60 text-indigo-200 shadow-sm shadow-indigo-500/20'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {day === 'ALL' ? 'All Days' : day}
                </button>
              );
            })}
          </div>

          {/* Department Filter + View Mode Switcher */}
          <div className="flex items-center gap-3">
            {departments.length > 1 && (
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="rounded-xl bg-slate-950/90 border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 outline-none focus:border-indigo-500 cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Depts' : `${d} Dept`}
                  </option>
                ))}
              </select>
            )}

            <div className="inline-flex rounded-xl bg-slate-950/90 border border-white/10 p-1">
              <button
                type="button"
                onClick={() => setViewMode('board')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'board'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Table
              </button>
            </div>
          </div>
        </div>

        {/* Scheduled Timetable Display */}
        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            Syncing academic timetable...
          </div>
        ) : filteredSlots.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            No timetable slots scheduled for the selected filter.
          </div>
        ) : viewMode === 'board' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSlots.map((slot, idx) => {
              const barGrad = DAY_ACCENTS[slot.day] || 'from-blue-500 to-indigo-500';
              return (
                <div
                  key={slot.entryKey || idx}
                  style={{ animationDelay: `${220 + idx * 55}ms` }}
                  className="tt-reveal tt-shimmer group relative overflow-hidden rounded-3xl border border-white/10 hover:border-indigo-500/45 bg-slate-900/65 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-indigo-950/30 flex flex-col justify-between"
                >
                  {/* Day-Colored Top Accent */}
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${barGrad} opacity-85`}
                  />

                  <div>
                    {/* Day & Cohort Header */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-xs font-black text-indigo-300">
                        {slot.day}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-300">
                        {slot.department} • Sem {slot.semester}
                      </span>
                    </div>

                    {/* Time Window */}
                    <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-slate-300 bg-slate-950/80 border border-white/10 px-3 py-1.5 rounded-xl mb-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {slot.startTime} — {slot.endTime}
                    </div>

                    {/* Subject Title */}
                    <h3 className="text-xl font-black text-white group-hover:text-indigo-300 transition-colors">
                      {slot.subject}
                    </h3>

                    {/* Faculty & Room Metadata */}
                    <div className="mt-4 pt-3 border-t border-white/10 space-y-1.5 text-xs text-slate-300">
                      <p className="flex items-center justify-between">
                        <span className="text-slate-400">Faculty</span>
                        <span className="font-bold text-white">{slot.faculty}</span>
                      </p>
                      <p className="flex items-center justify-between">
                        <span className="text-slate-400">Room / Lab</span>
                        <span className="font-mono font-bold text-cyan-300">{slot.room}</span>
                      </p>
                      <p className="flex items-center justify-between">
                        <span className="text-slate-400">Session</span>
                        <span className="text-slate-300">{slot.academicYear}</span>
                      </p>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-white/[0.07]">
                    <button
                      type="button"
                      onClick={() => openEditModal(slot)}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(slot)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Compact Table View */
          <div className="tt-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    <th className="py-4 px-6">Day</th>
                    <th className="py-4 px-6">Time Slot</th>
                    <th className="py-4 px-6">Subject</th>
                    <th className="py-4 px-6">Faculty</th>
                    <th className="py-4 px-6">Room</th>
                    <th className="py-4 px-6">Cohort</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredSlots.map((slot, idx) => (
                    <tr
                      key={slot.entryKey || idx}
                      className="hover:bg-indigo-500/[0.05] transition-colors"
                    >
                      <td className="py-4 px-6 font-bold text-indigo-300">{slot.day}</td>
                      <td className="py-4 px-6 font-mono text-xs text-slate-300">
                        {slot.startTime} – {slot.endTime}
                      </td>
                      <td className="py-4 px-6 font-bold text-white">{slot.subject}</td>
                      <td className="py-4 px-6 text-sm text-slate-300">{slot.faculty}</td>
                      <td className="py-4 px-6 font-mono text-xs text-cyan-300">
                        {slot.room}
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-400">
                        {slot.department} • Sem {slot.semester}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(slot)}
                            className="px-3 py-1 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(slot)}
                            className="px-3 py-1 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Edit Slot Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-xl rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Timetable Slot</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update day, time window, faculty, or room allocation
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSlot} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Day
                </label>
                <select
                  value={editForm.day}
                  onChange={(e) => setEditForm({ ...editForm, day: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={editForm.subject}
                  onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Start Time
                </label>
                <input
                  type="text"
                  required
                  value={editForm.startTime}
                  onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  End Time
                </label>
                <input
                  type="text"
                  required
                  value={editForm.endTime}
                  onChange={(e) => setEditForm({ ...editForm, endTime: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Faculty
                </label>
                <input
                  type="text"
                  value={editForm.faculty}
                  onChange={(e) => setEditForm({ ...editForm, faculty: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Room / Lab
                </label>
                <input
                  type="text"
                  value={editForm.room}
                  onChange={(e) => setEditForm({ ...editForm, room: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingSlot(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-slate-900/95 p-7 shadow-2xl">
            <h3 className="text-xl font-black text-white">Remove Timetable Slot?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Delete <span className="text-white font-bold">{deleteTarget.subject}</span> on{' '}
              <span className="text-indigo-300 font-bold">{deleteTarget.day}</span> (
              {deleteTarget.startTime} – {deleteTarget.endTime})?
            </p>
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-600/30 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Removing...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageTimetable;