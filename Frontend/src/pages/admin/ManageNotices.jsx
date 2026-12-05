import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

const CATEGORIES = ['General', 'Academic', 'Exam', 'Event', 'Fees', 'Holiday'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const AUDIENCES = ['All', 'Student', 'Faculty'];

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

function ManageNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Publish Notice Form State
  const [form, setForm] = useState({
    title: '',
    category: 'General',
    priority: 'Medium',
    targetAudience: 'All',
    content: '',
  });

  // Edit Modal State
  const [editingNotice, setEditingNotice] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'General',
    priority: 'Medium',
    targetAudience: 'All',
    content: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNotices = async () => {
    try {
      const { data } = await API.get('/notices/all').catch(() => API.get('/notices'));
      const list = data.notices || data || [];
      setNotices(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error loading notices:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load published notices.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handlePublishNotice = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        priority: form.priority,
        targetAudience: form.targetAudience,
        audience: form.targetAudience,
        content: form.content.trim(),
        description: form.content.trim(),
      };

      await API.post('/notices/add', payload).catch(() =>
        API.post('/notices/create', payload).catch(() => API.post('/notices', payload))
      );

      setForm({
        title: '',
        category: 'General',
        priority: 'Medium',
        targetAudience: 'All',
        content: '',
      });
      setMessage({ type: 'success', text: 'Notice broadcasted across the portal!' });
      fetchNotices();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to publish notice.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setEditForm({
      title: notice.title || '',
      category: notice.category || 'General',
      priority: notice.priority || 'Medium',
      targetAudience: notice.targetAudience || notice.audience || 'All',
      content: notice.content || notice.description || '',
    });
  };

  const handleUpdateNotice = async (e) => {
    e.preventDefault();
    if (!editingNotice) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        title: editForm.title.trim(),
        category: editForm.category,
        priority: editForm.priority,
        targetAudience: editForm.targetAudience,
        audience: editForm.targetAudience,
        content: editForm.content.trim(),
        description: editForm.content.trim(),
      };

      await API.put(`/notices/update/${editingNotice._id}`, payload).catch(() =>
        API.put(`/notices/${editingNotice._id}`, payload)
      );

      setEditingNotice(null);
      setMessage({ type: 'success', text: 'Notice updated successfully.' });
      fetchNotices();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update notice.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/notices/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/notices/${deleteTarget._id}`)
      );
      setMessage({ type: 'success', text: `"${deleteTarget.title}" removed.` });
      setDeleteTarget(null);
      fetchNotices();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete notice.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredNotices = useMemo(() => {
    const q = search.toLowerCase().trim();
    return notices.filter((n) => {
      const cat = (n.category || 'General').toLowerCase();
      const prio = (n.priority || 'Medium').toLowerCase();
      const body = (n.content || n.description || '').toLowerCase();
      const title = (n.title || '').toLowerCase();

      const matchesCat =
        categoryFilter === 'ALL' || cat === categoryFilter.toLowerCase();
      const matchesPrio =
        priorityFilter === 'ALL' || prio === priorityFilter.toLowerCase();
      const matchesQuery = !q || title.includes(q) || body.includes(q) || cat.includes(q);

      return matchesCat && matchesPrio && matchesQuery;
    });
  }, [notices, search, categoryFilter, priorityFilter]);

  const previewPriorityStyle =
    PRIORITY_STYLES[form.priority] || PRIORITY_STYLES.Medium;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes notFadeUp {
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
        .not-reveal {
          opacity: 0;
          animation: notFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .not-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .not-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .not-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] not-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-500/15 blur-[130px] not-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-600/20 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 not-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                Administration • Campus Broadcast System
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Notices
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Publish official announcements, fee alerts, and exam schedules to students and faculty.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Bulletins
            </p>
            <p className="text-lg font-black text-blue-400">
              {notices.length} {notices.length === 1 ? 'Notice' : 'Notices'}
            </p>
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

        {/* Glassmorphic Publish Notice Composer Card */}
        <div
          className="not-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-10 shadow-2xl shadow-blue-950/25"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-amber-400 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Broadcast New Notice</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure notice priority, category tag, and target audience
              </p>
            </div>

            {/* Live Notice Tag Preview */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <span className="px-2.5 py-0.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-[11px] font-bold text-blue-300">
                {form.category}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${previewPriorityStyle.badge}`}
              >
                {form.priority}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-white/[0.05] border border-white/10 text-[11px] font-bold text-slate-300">
                {form.targetAudience}
              </span>
            </div>
          </div>

          <form onSubmit={handlePublishNotice} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Notice Title
              </label>
              <input
                type="text"
                placeholder="e.g. Mid-Semester Exam Schedule Released"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                >
                  {PRIORITIES.map((prio) => (
                    <option key={prio} value={prio}>
                      {prio}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Target Audience
                </label>
                <select
                  value={form.targetAudience}
                  onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                >
                  {AUDIENCES.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Notice Content
              </label>
              <textarea
                rows="4"
                placeholder="Write the full announcement details here..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="not-shimmer relative overflow-hidden w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Publishing Notice...' : '+ Publish Notice'}
              </button>
            </div>
          </form>
        </div>

        {/* Published Notices Header + Filter Toolbar */}
        <div
          className="not-reveal flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5"
          style={{ animationDelay: '170ms' }}
        >
          <div>
            <h2 className="text-2xl font-black text-white">Published Notices</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live announcements visible on student and faculty dashboards
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements..."
              className="w-full sm:w-64 rounded-2xl bg-slate-900/80 border border-white/10 focus:border-blue-500/60 px-4 py-2 text-xs text-white placeholder-slate-500 outline-none"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 text-xs font-bold text-slate-300 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl bg-slate-900/90 border border-white/10 px-3 py-2 text-xs font-bold text-slate-300 outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="ALL">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Published Notices Feed */}
        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            Loading published announcements...
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            No notices match your filter criteria.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotices.map((notice, idx) => {
              const priority = notice.priority || 'Medium';
              const pStyle = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
              const category = notice.category || 'General';
              const audience = notice.targetAudience || notice.audience || 'All';
              const body = notice.content || notice.description || '';
              const postedDate = notice.createdAt || notice.date;

              return (
                <div
                  key={notice._id || idx}
                  style={{ animationDelay: `${210 + idx * 55}ms` }}
                  className={`not-reveal not-shimmer group relative overflow-hidden rounded-3xl border ${pStyle.cardBorder} bg-slate-900/65 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-950/25`}
                >
                  {/* Priority-Colored Top Accent Bar */}
                  <div
                    className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${pStyle.bar} opacity-85`}
                  />

                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2.5 flex-1">
                      {/* Title & Metadata Badges */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl font-black text-white group-hover:text-blue-300 transition-colors">
                          {notice.title}
                        </h3>

                        <span className="px-3 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/35 text-xs font-bold text-blue-300">
                          {category}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-xs font-bold ${pStyle.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${pStyle.dot}`} />
                          {priority}
                        </span>

                        <span className="px-3 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-xs font-bold text-slate-300">
                          {audience}
                        </span>
                      </div>

                      {/* Notice Content */}
                      <p className="text-sm text-slate-300/90 leading-relaxed whitespace-pre-line">
                        {body}
                      </p>

                      {/* Timestamp Footer */}
                      <p className="text-xs text-slate-500 pt-1">
                        Posted on{' '}
                        <span className="font-mono text-slate-400">
                          {postedDate
                            ? new Date(postedDate).toLocaleDateString('en-US')
                            : 'Today'}
                        </span>
                      </p>
                    </div>

                    {/* Edit & Delete Buttons */}
                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                      <button
                        type="button"
                        onClick={() => openEditModal(notice)}
                        className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 text-xs font-bold transition-all cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(notice)}
                        className="px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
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

      {/* Edit Notice Modal */}
      {editingNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-xl rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-blue-500 to-cyan-400 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Notice</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update announcement details, priority level, or target group
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingNotice(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateNotice} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Notice Title
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Category
                  </label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3 py-2.5 text-sm text-white outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Priority
                  </label>
                  <select
                    value={editForm.priority}
                    onChange={(e) =>
                      setEditForm({ ...editForm, priority: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3 py-2.5 text-sm text-white outline-none"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Audience
                  </label>
                  <select
                    value={editForm.targetAudience}
                    onChange={(e) =>
                      setEditForm({ ...editForm, targetAudience: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3 py-2.5 text-sm text-white outline-none"
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Notice Content
                </label>
                <textarea
                  rows="4"
                  required
                  value={editForm.content}
                  onChange={(e) =>
                    setEditForm({ ...editForm, content: e.target.value })
                  }
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingNotice(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/25 disabled:opacity-50 cursor-pointer"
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
            <h3 className="text-xl font-black text-white">Delete Notice?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to remove{' '}
              <span className="text-white font-bold">"{deleteTarget.title}"</span> from the
              campus notice board?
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

export default ManageNotices;