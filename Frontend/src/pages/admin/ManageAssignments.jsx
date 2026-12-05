import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'UPCOMING' | 'OVERDUE'
  const [message, setMessage] = useState({ type: '', text: '' });

  // Publish Assignment Form State
  const [form, setForm] = useState({
    title: '',
    subject: '',
    assignedBy: '',
    department: 'IT',
    semester: 5,
    dueDate: '',
    description: '',
  });

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    subject: '',
    assignedBy: '',
    department: 'IT',
    semester: 5,
    dueDate: '',
    description: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    try {
      const [assignRes, subRes, facRes] = await Promise.all([
        API.get('/assignments/all').catch(() => API.get('/assignments')),
        API.get('/subjects/all').catch(() => ({ data: { subjects: [] } })),
        API.get('/faculties/all').catch(() =>
          API.get('/faculty/all').catch(() => ({ data: { faculties: [] } }))
        ),
      ]);

      const fetchedAssignments = assignRes.data.assignments || assignRes.data || [];
      const fetchedSubjects = subRes.data.subjects || subRes.data || [];
      const fetchedFaculties =
        facRes.data.faculties || facRes.data.faculty || facRes.data || [];

      setAssignments(Array.isArray(fetchedAssignments) ? fetchedAssignments : []);
      setSubjects(Array.isArray(fetchedSubjects) ? fetchedSubjects : []);
      setFaculties(Array.isArray(fetchedFaculties) ? fetchedFaculties : []);

      setForm((prev) => ({
        ...prev,
        subject: prev.subject || fetchedSubjects[0]?._id || '',
        assignedBy: prev.assignedBy || fetchedFaculties[0]?._id || '',
      }));
    } catch (err) {
      console.error('Error loading assignment dependencies:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load assignments.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Resolve Subject & Faculty names even if backend returns raw ObjectIds
  const resolveSubject = (subjField) => {
    if (!subjField) return { name: 'General Subject', code: '' };
    if (typeof subjField === 'object') {
      return { name: subjField.name || 'Subject', code: subjField.code || '' };
    }
    const found = subjects.find((s) => s._id === subjField);
    return found
      ? { name: found.name, code: found.code }
      : { name: 'Subject', code: '' };
  };

  const resolveFaculty = (facField) => {
    if (!facField) return 'Faculty';
    if (typeof facField === 'object') return facField.name || 'Faculty';
    const found = faculties.find((f) => f._id === facField);
    return found ? found.name : 'Faculty';
  };

  const getDeadlineMeta = (dueDateStr) => {
    if (!dueDateStr) {
      return {
        label: 'No Deadline',
        isOverdue: false,
        badgeClass: 'bg-slate-800 text-slate-300 border-white/10',
        barClass: 'from-blue-500 to-cyan-400',
      };
    }
    const due = new Date(dueDateStr);
    const today = new Date();
    due.setHours(23, 59, 59, 999);
    const diffMs = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        label: `Overdue (${Math.abs(diffDays)}d ago)`,
        isOverdue: true,
        badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
        barClass: 'from-rose-500 to-pink-500',
      };
    }
    if (diffDays === 0) {
      return {
        label: 'Due Today',
        isOverdue: false,
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
        barClass: 'from-amber-400 to-orange-500',
      };
    }
    return {
      label: `Due in ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`,
      isOverdue: false,
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
      barClass: 'from-cyan-400 via-blue-500 to-indigo-500',
    };
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        title: form.title.trim(),
        subject: form.subject,
        assignedBy: form.assignedBy || undefined,
        department: form.department.trim().toUpperCase(),
        semester: Number(form.semester),
        dueDate: form.dueDate,
        description: form.description.trim(),
      };

      await API.post('/assignments/add', payload).catch(() =>
        API.post('/assignments', payload)
      );

      setForm((prev) => ({
        ...prev,
        title: '',
        dueDate: '',
        description: '',
      }));
      setMessage({ type: 'success', text: 'Assignment published to students!' });
      fetchData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to publish assignment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditForm({
      title: item.title || '',
      subject:
        typeof item.subject === 'object' ? item.subject?._id || '' : item.subject || '',
      assignedBy:
        typeof item.assignedBy === 'object'
          ? item.assignedBy?._id || ''
          : item.assignedBy || '',
      department: item.department || 'IT',
      semester: item.semester || 5,
      dueDate: item.dueDate ? new Date(item.dueDate).toISOString().split('T')[0] : '',
      description: item.description || '',
    });
  };

  const handleUpdateAssignment = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        title: editForm.title.trim(),
        subject: editForm.subject,
        assignedBy: editForm.assignedBy || undefined,
        department: editForm.department.trim().toUpperCase(),
        semester: Number(editForm.semester),
        dueDate: editForm.dueDate,
        description: editForm.description.trim(),
      };

      await API.put(`/assignments/update/${editingItem._id}`, payload).catch(() =>
        API.put(`/assignments/${editingItem._id}`, payload)
      );

      setEditingItem(null);
      setMessage({ type: 'success', text: 'Assignment updated successfully.' });
      fetchData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update assignment.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/assignments/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/assignments/${deleteTarget._id}`)
      );
      setMessage({ type: 'success', text: `"${deleteTarget.title}" removed.` });
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete assignment.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const departments = useMemo(() => {
    const set = new Set(
      assignments
        .map((a) => (a.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = search.toLowerCase().trim();
    return assignments.filter((a) => {
      const dept = (a.department || '').trim().toUpperCase();
      const subj = resolveSubject(a.subject);
      const facName = resolveFaculty(a.assignedBy);
      const deadline = getDeadlineMeta(a.dueDate);

      const matchesDept = selectedDept === 'ALL' || dept === selectedDept;
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'UPCOMING' && !deadline.isOverdue) ||
        (statusFilter === 'OVERDUE' && deadline.isOverdue);
      const matchesQuery =
        !q ||
        (a.title || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q) ||
        subj.name.toLowerCase().includes(q) ||
        subj.code.toLowerCase().includes(q) ||
        facName.toLowerCase().includes(q);

      return matchesDept && matchesStatus && matchesQuery;
    });
  }, [assignments, search, selectedDept, statusFilter, subjects, faculties]);

  const previewSubject = resolveSubject(form.subject);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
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
        @keyframes modalPop {
          0% { opacity: 0; transform: scale(0.94) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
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
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .asg-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] asg-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px] asg-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-600/20 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 asg-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                Administration • Coursework & Deadlines
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Assignments
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Publish coursework tasks, assign subject deadlines, and manage student deliverables.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Published Tasks
              </p>
              <p className="text-lg font-black text-cyan-400">
                {assignments.length} {assignments.length === 1 ? 'Task' : 'Tasks'}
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

        {/* Glassmorphic Publish Assignment Card */}
        <div
          className="asg-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-blue-950/25"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Create New Assignment</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Link subject, faculty mentor, cohort, and submission deadline
              </p>
            </div>

            {/* Live Assignment Badge Preview */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 font-mono text-xs font-black text-cyan-300">
                {previewSubject.code || 'TASK'}
              </span>
              <div className="text-xs">
                <p className="font-bold text-slate-200">
                  {form.title.trim() || 'Assignment Title'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {(form.department || 'IT').toUpperCase()} • Sem {form.semester || 5}{' '}
                  {form.dueDate ? `• Due ${form.dueDate}` : ''}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handlePublish} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Assignment Title
              </label>
              <input
                type="text"
                placeholder="e.g. Lab 4: Neural Network Forward Pass"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Subject
              </label>
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                required
              >
                <option value="">-- Select Subject --</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Assigned Faculty
              </label>
              <select
                value={form.assignedBy}
                onChange={(e) => setForm({ ...form, assignedBy: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                required={faculties.length > 0}
              >
                <option value="">-- Select Faculty --</option>
                {faculties.map((fac) => (
                  <option key={fac._id} value={fac._id}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Department
              </label>
              <input
                type="text"
                placeholder="e.g. IT"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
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
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Submission Deadline
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                style={{ colorScheme: 'dark' }}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                required
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Instructions & Submission Guidelines
              </label>
              <textarea
                rows="2"
                placeholder="Provide problem statement, formatting rules, or portal submission instructions..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="asg-shimmer relative overflow-hidden w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Publishing Assignment...' : '+ Publish Assignment'}
              </button>
            </div>
          </form>
        </div>

        {/* Search & Filter Toolbar */}
        <div
          className="asg-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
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
              placeholder="Search assignments by title, subject, or faculty..."
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 pl-11 pr-9 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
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
            {[
              { id: 'ALL', label: 'All Tasks' },
              { id: 'UPCOMING', label: 'Active / Upcoming' },
              { id: 'OVERDUE', label: 'Past Deadline' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-blue-600/25 border-blue-500/60 text-blue-300'
                    : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {departments.length > 1 && (
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="ml-1 rounded-xl bg-slate-950/90 border border-white/10 px-3 py-1.5 text-xs font-bold text-slate-300 outline-none focus:border-blue-500 cursor-pointer"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d === 'ALL' ? 'All Depts' : `${d} Dept`}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Published Assignments Grid */}
        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            Syncing published assignments...
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            No assignments match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredAssignments.map((item, idx) => {
              const subj = resolveSubject(item.subject);
              const facultyName = resolveFaculty(item.assignedBy);
              const deadline = getDeadlineMeta(item.dueDate);

              return (
                <div
                  key={item._id || idx}
                  style={{ animationDelay: `${220 + idx * 60}ms` }}
                  className="asg-reveal asg-shimmer group relative overflow-hidden rounded-3xl border border-white/10 hover:border-blue-500/45 bg-slate-900/65 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-blue-950/30 flex flex-col justify-between"
                >
                  {/* Deadline-Colored Top Accent */}
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${deadline.barClass} opacity-85`}
                  />

                  <div>
                    {/* Top Chips Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300">
                          {subj.name}
                          {subj.code ? ` (${subj.code})` : ''}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] font-bold text-slate-300">
                          {(item.department || 'IT').toUpperCase()} • Sem {item.semester || 5}
                        </span>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border ${deadline.badgeClass}`}
                      >
                        {deadline.label}
                      </span>
                    </div>

                    {/* Assignment Title */}
                    <h3 className="text-xl font-black text-white group-hover:text-blue-300 transition-colors">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-slate-300/90 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Metadata & Actions Footer */}
                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs text-slate-400 space-y-0.5">
                      <p>
                        Faculty: <span className="font-bold text-slate-200">{facultyName}</span>
                      </p>
                      <p>
                        Due Date:{' '}
                        <span className="font-mono text-slate-300">
                          {item.dueDate
                            ? new Date(item.dueDate).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Open'}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Assignment Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-xl rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 to-cyan-400 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Assignment</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update instructions, subject, or submission deadline
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAssignment} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Assignment Title
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Subject
                </label>
                <select
                  value={editForm.subject}
                  onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                >
                  {subjects.map((sub) => (
                    <option key={sub._id} value={sub._id}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={editForm.dueDate}
                  onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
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
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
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
                  required
                  value={editForm.semester}
                  onChange={(e) =>
                    setEditForm({ ...editForm, semester: e.target.value })
                  }
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Instructions / Description
                </label>
                <textarea
                  rows="3"
                  required
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-xs font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 cursor-pointer"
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
            <h3 className="text-xl font-black text-white">Delete Assignment?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to remove{' '}
              <span className="text-white font-bold">"{deleteTarget.title}"</span>? Students
              will no longer see this task on their portal.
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

export default ManageAssignments;