import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

const STATUS_CYCLE = ['Present', 'Absent', 'Late'];

const STATUS_STYLES = {
  Present: {
    pillActive:
      'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/30',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    cardBorder: 'border-emerald-500/25 hover:border-emerald-400/50',
    dot: 'bg-emerald-400',
  },
  Absent: {
    pillActive:
      'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
    cardBorder: 'border-rose-500/25 hover:border-rose-400/50',
    dot: 'bg-rose-400',
  },
  Late: {
    pillActive:
      'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/30',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    cardBorder: 'border-amber-500/25 hover:border-amber-400/50',
    dot: 'bg-amber-400',
  },
};

function ManageAttendance() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Roll-Call Session Controls
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [studentSearch, setStudentSearch] = useState('');
  const [attendanceMap, setAttendanceMap] = useState({});

  // Saved Records Filters & Inline State
  const [recordSearch, setRecordSearch] = useState('');
  const [updatingRecordId, setUpdatingRecordId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchAllData = async () => {
    try {
      const [stuRes, subRes, attRes] = await Promise.all([
        API.get('/students/all').catch(() => API.get('/students')),
        API.get('/subjects/all').catch(() => ({ data: { subjects: [] } })),
        API.get('/attendance/all').catch(() =>
          API.get('/attendance').catch(() => ({ data: [] }))
        ),
      ]);

      const stuList = stuRes.data.students || stuRes.data || [];
      const subList = subRes.data.subjects || subRes.data || [];
      const attList = attRes.data.attendance || attRes.data.records || attRes.data || [];

      const safeStudents = Array.isArray(stuList) ? stuList : [];
      const safeSubjects = Array.isArray(subList) ? subList : [];
      const safeRecords = Array.isArray(attList) ? attList : [];

      setStudents(safeStudents);
      setSubjects(safeSubjects);
      setRecords(safeRecords);

      setSelectedSubject((prev) => prev || safeSubjects[0]?._id || '');

      // Default every student to 'Present' if not already set
      setAttendanceMap((prev) => {
        const next = { ...prev };
        safeStudents.forEach((s) => {
          if (!next[s._id]) next[s._id] = 'Present';
        });
        return next;
      });
    } catch (err) {
      console.error('Error loading attendance data:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load attendance data.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const departments = useMemo(() => {
    const set = new Set(
      students
        .map((s) => (s.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.toLowerCase().trim();
    return students.filter((s) => {
      const dept = (s.department || '').trim().toUpperCase();
      const roll = String(s.rollNumber || s.enrollmentNo || '').toLowerCase();
      const matchesDept = deptFilter === 'ALL' || dept === deptFilter;
      const matchesQuery =
        !q || (s.name || '').toLowerCase().includes(q) || roll.includes(q);
      return matchesDept && matchesQuery;
    });
  }, [students, deptFilter, studentSearch]);

  // Live Roll-Call Telemetry Stats
  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    filteredStudents.forEach((s) => {
      const st = attendanceMap[s._id] || 'Present';
      if (st === 'Present') present += 1;
      else if (st === 'Absent') absent += 1;
      else if (st === 'Late') late += 1;
    });
    const total = filteredStudents.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, absent, late, rate };
  }, [filteredStudents, attendanceMap]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceMap((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    setAttendanceMap((prev) => {
      const updated = { ...prev };
      filteredStudents.forEach((s) => {
        updated[s._id] = status;
      });
      return updated;
    });
  };

  const handleSaveAttendance = async () => {
    if (filteredStudents.length === 0) return;
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const entries = filteredStudents.map((s) => ({
        student: s._id,
        studentId: s._id,
        subject: selectedSubject || undefined,
        date,
        status: attendanceMap[s._id] || 'Present',
      }));

      // Try bulk endpoint first, fall back to individual requests if needed
      await API.post('/attendance/mark', {
        date,
        subject: selectedSubject || undefined,
        records: entries,
        attendance: entries,
      }).catch(async () => {
        await API.post('/attendance/bulk', { records: entries }).catch(async () => {
          await Promise.all(entries.map((item) => API.post('/attendance', item)));
        });
      });

      setMessage({
        type: 'success',
        text: `Saved attendance for ${entries.length} student(s) on ${date}!`,
      });
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save attendance records.',
      });
    } finally {
      setSaving(false);
    }
  };

  // Cycle status inline in Saved Attendance Records table
  const handleCycleRecordStatus = async (rec) => {
    const current = rec.status || 'Present';
    const nextStatus =
      STATUS_CYCLE[(STATUS_CYCLE.indexOf(current) + 1) % STATUS_CYCLE.length];

    setUpdatingRecordId(rec._id);
    try {
      await API.put(`/attendance/update/${rec._id}`, { status: nextStatus }).catch(() =>
        API.put(`/attendance/${rec._id}`, { status: nextStatus })
      );
      setRecords((prev) =>
        prev.map((item) =>
          item._id === rec._id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update attendance status.',
      });
    } finally {
      setUpdatingRecordId('');
    }
  };

  const confirmDeleteRecord = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/attendance/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/attendance/${deleteTarget._id}`)
      );
      setRecords((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setMessage({ type: 'success', text: 'Attendance record deleted.' });
      setDeleteTarget(null);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete record.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const resolveStudent = (stuField) => {
    if (!stuField) return { name: 'Student', roll: '' };
    if (typeof stuField === 'object') {
      return {
        name: stuField.name || 'Student',
        roll: stuField.rollNumber || stuField.enrollmentNo || '',
      };
    }
    const found = students.find((s) => s._id === stuField);
    return found
      ? { name: found.name, roll: found.rollNumber || found.enrollmentNo || '' }
      : { name: 'Student', roll: '' };
  };

  const resolveSubjectName = (subField) => {
    if (!subField) return 'General';
    if (typeof subField === 'object') {
      return subField.code ? `${subField.name} (${subField.code})` : subField.name || 'General';
    }
    const found = subjects.find((s) => s._id === subField);
    return found ? `${found.name} (${found.code})` : 'General';
  };

  const filteredRecords = useMemo(() => {
    const q = recordSearch.toLowerCase().trim();
    return records.filter((rec) => {
      const stu = resolveStudent(rec.student);
      const subName = resolveSubjectName(rec.subject);
      return (
        !q ||
        stu.name.toLowerCase().includes(q) ||
        String(stu.roll).toLowerCase().includes(q) ||
        subName.toLowerCase().includes(q) ||
        (rec.status || '').toLowerCase().includes(q)
      );
    });
  }, [records, recordSearch, students, subjects]);

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'ST').toUpperCase();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes attFadeUp {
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
        .att-reveal {
          opacity: 0;
          animation: attFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .att-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .att-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .att-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-emerald-600/20 blur-[130px] att-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] att-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header + Bulk Roll-Call Buttons */}
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 att-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                Administration • Daily Roll Call
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Attendance Management
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Mark daily student attendance, monitor session presence rates, or edit existing logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => handleMarkAll('Present')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-bold text-emerald-300 transition-all cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Mark All Present
            </button>
            <button
              type="button"
              onClick={() => handleMarkAll('Absent')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-bold text-rose-300 transition-all cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              Mark All Absent
            </button>
          </div>
        </div>

        {/* Status Banner */}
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

        {/* Live Session Telemetry Strip */}
        <div
          className="att-reveal grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
          style={{ animationDelay: '70ms' }}
        >
          <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Present Count
            </p>
            <p className="text-2xl font-black text-emerald-400 mt-1">{stats.present}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Absent Count
            </p>
            <p className="text-2xl font-black text-rose-400 mt-1">{stats.absent}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Late Arrivals
            </p>
            <p className="text-2xl font-black text-amber-400 mt-1">{stats.late}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Session Presence
              </p>
              <span className="text-xs font-black text-cyan-400">{stats.rate}%</span>
            </div>
            <div className="mt-2.5 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                style={{ width: `${stats.rate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Session Control Bar */}
        <div
          className="att-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 mb-6 shadow-2xl shadow-blue-950/25"
          style={{ animationDelay: '130ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-blue-500 to-cyan-400 opacity-85" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Session Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ colorScheme: 'dark' }}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                <option value="">General Lecture</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Department
              </label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-3.5 py-3 text-sm text-white outline-none transition-all cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Depts' : d}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={saving || filteredStudents.length === 0}
                className="att-shimmer relative overflow-hidden w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {saving ? 'Saving Roll Call...' : 'Save Attendance'}
              </button>
            </div>
          </div>

          {/* Quick Student Filter Input */}
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Filter student roster by name or roll no..."
                className="w-full rounded-xl bg-slate-950/70 border border-white/10 focus:border-blue-500/50 px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>
            <p className="text-xs text-slate-400">
              Marking <span className="font-bold text-white">{filteredStudents.length}</span>{' '}
              enrolled student(s)
            </p>
          </div>
        </div>

        {/* Interactive Student Roll-Call Cards */}
        <div className="space-y-3 mb-12">
          {loading ? (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
              Loading student roster...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
              No students found for the selected filter.
            </div>
          ) : (
            filteredStudents.map((stu, idx) => {
              const currentStatus = attendanceMap[stu._id] || 'Present';
              const styleMeta = STATUS_STYLES[currentStatus] || STATUS_STYLES.Present;
              const roll = stu.rollNumber || stu.enrollmentNo || '-';

              return (
                <div
                  key={stu._id || idx}
                  style={{ animationDelay: `${180 + idx * 45}ms` }}
                  className={`att-reveal rounded-2xl border ${styleMeta.cardBorder} bg-slate-900/65 backdrop-blur-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200 hover:bg-slate-900/85`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl p-[2px] bg-gradient-to-br from-rose-500 via-purple-500 to-blue-500 shrink-0">
                      <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-xs font-black text-white">
                        {getInitials(stu.name)}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-base">{stu.name}</h3>
                      <p className="text-xs text-slate-400 font-mono">
                        {roll} • {(stu.department || 'IT').toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Segmented Status Buttons */}
                  <div className="inline-flex items-center gap-2 self-start sm:self-auto bg-slate-950/80 p-1.5 rounded-2xl border border-white/10">
                    {STATUS_CYCLE.map((statusOption) => {
                      const isSelected = currentStatus === statusOption;
                      const optionStyle = STATUS_STYLES[statusOption];
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => handleStatusChange(stu._id, statusOption)}
                          className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            isSelected
                              ? optionStyle.pillActive
                              : 'border-transparent text-slate-400 hover:text-white hover:bg-white/[0.05]'
                          }`}
                        >
                          {statusOption}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Saved Attendance Records Section */}
        <div className="att-reveal" style={{ animationDelay: '260ms' }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-2xl font-black text-white">Saved Attendance Records</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any status badge to cycle between Present, Absent, and Late
              </p>
            </div>

            <input
              type="text"
              value={recordSearch}
              onChange={(e) => setRecordSearch(e.target.value)}
              placeholder="Search logs by student, subject, or status..."
              className="w-full sm:w-72 rounded-2xl bg-slate-900/80 border border-white/10 focus:border-blue-500/60 px-4 py-2 text-xs text-white placeholder-slate-500 outline-none"
            />
          </div>

          <div className="relative rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 opacity-80" />

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    <th className="py-4 px-6">Student</th>
                    <th className="py-4 px-6">Subject</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Status (Click to Edit)</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.06]">
                  {filteredRecords.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-10 text-center text-slate-400 text-sm">
                        No saved attendance logs found.
                      </td>
                    </tr>
                  ) : (
                    filteredRecords.map((rec, idx) => {
                      const stu = resolveStudent(rec.student);
                      const status = rec.status || 'Present';
                      const badgeStyle =
                        STATUS_STYLES[status]?.badge || STATUS_STYLES.Present.badge;
                      const dotStyle =
                        STATUS_STYLES[status]?.dot || STATUS_STYLES.Present.dot;

                      return (
                        <tr
                          key={rec._id || idx}
                          className="hover:bg-blue-500/[0.05] transition-colors"
                        >
                          <td className="py-4 px-6">
                            <p className="font-bold text-white">{stu.name}</p>
                            {stu.roll && (
                              <p className="text-xs font-mono text-slate-400">{stu.roll}</p>
                            )}
                          </td>

                          <td className="py-4 px-6">
                            <span className="text-sm font-bold text-cyan-300">
                              {resolveSubjectName(rec.subject)}
                            </span>
                          </td>

                          <td className="py-4 px-6 font-mono text-xs text-slate-300">
                            {rec.date
                              ? new Date(rec.date).toLocaleDateString('en-US')
                              : '-'}
                          </td>

                          <td className="py-4 px-6">
                            <button
                              type="button"
                              disabled={updatingRecordId === rec._id}
                              onClick={() => handleCycleRecordStatus(rec)}
                              title="Click to cycle status"
                              className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-xs font-bold transition-all hover:scale-105 cursor-pointer ${badgeStyle}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${dotStyle}`} />
                              {updatingRecordId === rec._id ? 'Updating...' : status}
                              <span className="opacity-70 text-[10px]">✎</span>
                            </button>
                          </td>

                          <td className="py-4 px-6 text-right">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(rec)}
                              className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              Delete
                            </button>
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-slate-900/95 p-7 shadow-2xl">
            <h3 className="text-xl font-black text-white">Delete Attendance Record?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to permanently remove this attendance entry?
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
                onClick={confirmDeleteRecord}
                disabled={deleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-lg shadow-rose-600/30 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageAttendance;