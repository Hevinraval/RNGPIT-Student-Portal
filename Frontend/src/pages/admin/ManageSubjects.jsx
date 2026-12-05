import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedSem, setSelectedSem] = useState('ALL');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Add Subject Form State
  const [form, setForm] = useState({
    name: '',
    code: '',
    department: 'IT',
    semester: 5,
    credits: 3,
  });

  // Edit Modal State
  const [editingSubject, setEditingSubject] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    code: '',
    department: 'IT',
    semester: 5,
    credits: 3,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubjects = async () => {
    try {
      const { data } = await API.get('/subjects/all').catch(() => API.get('/subjects'));
      const list = data.subjects || data || [];
      setSubjects(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error fetching subjects:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load curriculum subjects.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        department: form.department.trim().toUpperCase(),
        semester: Number(form.semester),
        credits: Number(form.credits) || 3,
      };

      await API.post('/subjects/add', payload).catch(() => API.post('/subjects', payload));

      setForm({
        name: '',
        code: '',
        department: form.department.trim().toUpperCase() || 'IT',
        semester: form.semester,
        credits: 3,
      });
      setMessage({ type: 'success', text: `Subject ${payload.code} added to curriculum!` });
      fetchSubjects();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add subject.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (sub) => {
    setEditingSubject(sub);
    setEditForm({
      name: sub.name || '',
      code: sub.code || '',
      department: sub.department || 'IT',
      semester: sub.semester || 5,
      credits: sub.credits ?? 3,
    });
  };

  const handleUpdateSubject = async (e) => {
    e.preventDefault();
    if (!editingSubject) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: editForm.name.trim(),
        code: editForm.code.trim().toUpperCase(),
        department: editForm.department.trim().toUpperCase(),
        semester: Number(editForm.semester),
        credits: Number(editForm.credits) || 3,
      };

      await API.put(`/subjects/update/${editingSubject._id}`, payload).catch(() =>
        API.put(`/subjects/${editingSubject._id}`, payload)
      );

      setEditingSubject(null);
      setMessage({ type: 'success', text: 'Subject updated successfully.' });
      fetchSubjects();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update subject.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/subjects/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/subjects/${deleteTarget._id}`)
      );
      setMessage({
        type: 'success',
        text: `${deleteTarget.code} (${deleteTarget.name}) deleted.`,
      });
      setDeleteTarget(null);
      fetchSubjects();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete subject.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const departments = useMemo(() => {
    const set = new Set(
      subjects
        .map((s) => (s.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [subjects]);

  const semesters = useMemo(() => {
    const set = new Set(
      subjects
        .map((s) => (s.semester !== undefined && s.semester !== null ? String(s.semester) : ''))
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set).sort((a, b) => Number(a) - Number(b))];
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = search.toLowerCase().trim();
    return subjects.filter((s) => {
      const dept = (s.department || '').trim().toUpperCase();
      const sem = String(s.semester || '');
      const matchesDept = selectedDept === 'ALL' || dept === selectedDept;
      const matchesSem = selectedSem === 'ALL' || sem === selectedSem;
      const matchesQuery =
        !q ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.code || '').toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q);
      return matchesDept && matchesSem && matchesQuery;
    });
  }, [subjects, search, selectedDept, selectedSem]);

  const totalCredits = useMemo(
    () => filteredSubjects.reduce((acc, s) => acc + (Number(s.credits) || 3), 0),
    [filteredSubjects]
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes subFadeUp {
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
        .sub-reveal {
          opacity: 0;
          animation: subFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .sub-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .sub-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .sub-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-cyan-600/20 blur-[130px] sub-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] sub-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-500/15 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 sub-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                Administration • Academic Curriculum
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Subjects
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Configure course codes, credit weights, and semester-wise subjects across departments.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Courses
              </p>
              <p className="text-lg font-black text-cyan-400">{subjects.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Filtered Credits
              </p>
              <p className="text-lg font-black text-blue-400">{totalCredits}</p>
            </div>
          </div>
        </div>

        {/* Status Alert Banner */}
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

        {/* Glassmorphic Add Subject Form Card */}
        <div
          className="sub-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-blue-950/20"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Add New Subject</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Define subject code, semester placement, and credit allocation
              </p>
            </div>

            {/* Live Course Chip Preview */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 font-mono text-xs font-black text-cyan-300">
                {form.code.trim().toUpperCase() || 'CODE'}
              </span>
              <div className="text-xs">
                <p className="font-bold text-slate-200">
                  {form.name.trim() || 'Subject Title'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {(form.department || 'IT').toUpperCase()} • Sem {form.semester || 5} •{' '}
                  {form.credits || 3} Credits
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddSubject} className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Subject Name
              </label>
              <input
                type="text"
                placeholder="e.g. Artificial Intelligence"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Subject Code
              </label>
              <input
                type="text"
                placeholder="e.g. 1IT503"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 text-sm font-mono text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Department
              </label>
              <input
                type="text"
                placeholder="e.g. IT"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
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
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Credits
              </label>
              <input
                type="number"
                min="1"
                max="10"
                placeholder="e.g. 3"
                value={form.credits}
                onChange={(e) => setForm({ ...form, credits: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="sub-shimmer relative overflow-hidden w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Adding Subject...' : '+ Add Subject'}
              </button>
            </div>
          </form>
        </div>

        {/* Search & Filter Toolbar */}
        <div
          className="sub-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          style={{ animationDelay: '180ms' }}
        >
          <div className="relative flex-1 max-w-md">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject code or name..."
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-cyan-500/60 pl-11 pr-9 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {departments.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-600/25 border-cyan-500/60 text-cyan-300'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {dept}
                </button>
              );
            })}

            {semesters.length > 1 && (
              <select
                value={selectedSem}
                onChange={(e) => setSelectedSem(e.target.value)}
                className="ml-1 rounded-xl bg-slate-950/90 border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 outline-none focus:border-cyan-500 cursor-pointer"
              >
                <option value="ALL">All Semesters</option>
                {semesters
                  .filter((s) => s !== 'ALL')
                  .map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>

        {/* Glassmorphic Curriculum Table */}
        <div
          className="sub-reveal relative rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl shadow-blue-950/30"
          style={{ animationDelay: '260ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 opacity-80" />

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  <th className="py-4 px-6">Subject Code</th>
                  <th className="py-4 px-6">Subject Name</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Semester</th>
                  <th className="py-4 px-6">Credits</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 text-sm">
                      Loading curriculum subjects...
                    </td>
                  </tr>
                ) : filteredSubjects.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 text-sm">
                      No matching subjects found. Add a subject above to get started.
                    </td>
                  </tr>
                ) : (
                  filteredSubjects.map((sub, idx) => (
                    <tr
                      key={sub._id || idx}
                      className="group hover:bg-cyan-500/[0.05] transition-colors duration-200"
                    >
                      {/* Monospace Subject Code Pill */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-500/30 font-mono text-xs font-black text-cyan-300 shadow-sm">
                          {sub.code}
                        </span>
                      </td>

                      {/* Subject Name */}
                      <td className="py-4 px-6">
                        <p className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                          {sub.name}
                        </p>
                      </td>

                      {/* Department Pill */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          {(sub.department || 'IT').toUpperCase()}
                        </span>
                      </td>

                      {/* Semester Badge */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-3 py-1 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs font-bold text-blue-300">
                          Sem {sub.semester}
                        </span>
                      </td>

                      {/* Credits Badge */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-xs font-bold text-purple-300">
                          {sub.credits ?? 3} Cr
                        </span>
                      </td>

                      {/* Edit & Delete Actions */}
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(sub)}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sub)}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Edit Subject Glass Modal */}
      {editingSubject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-lg rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-500 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Subject</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update course code, semester, or credit weight
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingSubject(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSubject} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Subject Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Subject Code
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.code}
                    onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 px-4 py-2.5 text-sm font-mono text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.department}
                    onChange={(e) =>
                      setEditForm({ ...editForm, department: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Semester
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    required
                    value={editForm.semester}
                    onChange={(e) =>
                      setEditForm({ ...editForm, semester: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Credits
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={editForm.credits}
                    onChange={(e) =>
                      setEditForm({ ...editForm, credits: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-cyan-500 px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-xs font-bold text-white shadow-lg shadow-cyan-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Glass Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-md rounded-3xl border border-rose-500/30 bg-slate-900/95 p-7 shadow-2xl">
            <h3 className="text-xl font-black text-white">Delete Subject?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to remove{' '}
              <span className="text-cyan-300 font-mono font-bold">{deleteTarget.code}</span>{' '}
              (<span className="text-white font-bold">{deleteTarget.name}</span>) from the
              curriculum?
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
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageSubjects;