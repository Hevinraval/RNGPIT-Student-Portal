import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageFaculty() {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [copiedId, setCopiedId] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Add Faculty Form State
  const [form, setForm] = useState({
    name: '',
    email: '',
    designation: '',
    department: 'IT',
    image: '',
  });

  // Edit Modal State
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    designation: '',
    department: '',
    image: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFaculties = async () => {
    try {
      const { data } = await API.get('/faculties/all').catch(() =>
        API.get('/faculty/all').catch(() => API.get('/faculty'))
      );
      const list = data.faculties || data.faculty || data || [];
      setFaculties(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error fetching faculty:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load faculty directory.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        designation: form.designation.trim(),
        department: form.department.trim().toUpperCase(),
        image: form.image.trim(),
        imageUrl: form.image.trim(),
      };

      await API.post('/faculties/add', payload).catch(() =>
        API.post('/faculty/add', payload).catch(() => API.post('/faculty', payload))
      );

      setForm({
        name: '',
        email: '',
        designation: '',
        department: 'IT',
        image: '',
      });
      setMessage({ type: 'success', text: 'Faculty member added to directory!' });
      fetchFaculties();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add faculty member.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (fac) => {
    setEditingFaculty(fac);
    setEditForm({
      name: fac.name || '',
      email: fac.email || '',
      designation: fac.designation || fac.facultyId || '',
      department: fac.department || 'IT',
      image: fac.image || fac.imageUrl || '',
    });
  };

  const handleUpdateFaculty = async (e) => {
    e.preventDefault();
    if (!editingFaculty) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        designation: editForm.designation.trim(),
        department: editForm.department.trim().toUpperCase(),
        image: editForm.image.trim(),
        imageUrl: editForm.image.trim(),
      };

      await API.put(`/faculties/update/${editingFaculty._id}`, payload).catch(() =>
        API.put(`/faculty/update/${editingFaculty._id}`, payload).catch(() =>
          API.put(`/faculty/${editingFaculty._id}`, payload)
        )
      );

      setEditingFaculty(null);
      setMessage({ type: 'success', text: 'Faculty profile updated successfully.' });
      fetchFaculties();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update faculty profile.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/faculties/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/faculty/delete/${deleteTarget._id}`).catch(() =>
          API.delete(`/faculty/${deleteTarget._id}`)
        )
      );
      setMessage({ type: 'success', text: `${deleteTarget.name} removed from directory.` });
      setDeleteTarget(null);
      fetchFaculties();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete faculty member.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyEmail = (id, email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 1600);
  };

  // Unique departments for filter bar
  const departments = useMemo(() => {
    const set = new Set(
      faculties
        .map((f) => (f.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [faculties]);

  // Filtered faculty list
  const filteredFaculties = useMemo(() => {
    const q = search.toLowerCase().trim();
    return faculties.filter((f) => {
      const dept = (f.department || '').trim().toUpperCase();
      const matchesDept = selectedDept === 'ALL' || dept === selectedDept;
      const matchesQuery =
        !q ||
        (f.name || '').toLowerCase().includes(q) ||
        (f.email || '').toLowerCase().includes(q) ||
        (f.designation || f.facultyId || '').toLowerCase().includes(q) ||
        dept.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [faculties, search, selectedDept]);

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'FC').toUpperCase();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes facFadeUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbFloat {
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
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .fac-shimmer:hover::after {
          animation: shimmerSweep 0.85s ease-out;
        }
        .modal-enter {
          animation: modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      {/* Subtle Cyber Dot Matrix & Ambient Glow Orbs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-purple-600/25 blur-[130px] fac-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px] fac-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 fac-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                Administration • Academic Staff
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Faculty
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Onboard professors, assign designations, and manage departmental faculty records.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Directory
            </p>
            <p className="text-lg font-black text-purple-400">
              {faculties.length} {faculties.length === 1 ? 'Member' : 'Members'}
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

        {/* Glassmorphic Add New Faculty Card */}
        <div
          className="fac-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-purple-950/20"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Add New Faculty</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Register a new faculty profile into the RNGPIT ERP database
              </p>
            </div>

            {/* Live Badge Preview */}
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-xs font-black text-white">
                {getInitials(form.name || 'FC')}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-200">
                  {form.name.trim() || 'Faculty Preview'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {form.designation.trim() || 'Designation'} •{' '}
                  {(form.department || 'IT').toUpperCase()}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddFaculty} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Faculty Name
              </label>
              <input
                type="text"
                placeholder="e.g. Prof. Zeel Bhatt"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Faculty Email
              </label>
              <input
                type="email"
                placeholder="e.g. zeel@rngpit.co.in"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Designation / Faculty Code
              </label>
              <input
                type="text"
                placeholder="e.g. Assistant Professor or C002"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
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
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Profile Image URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            <div className="md:col-span-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Adding Faculty...' : '+ Add Faculty Member'}
              </button>
            </div>
          </form>
        </div>

        {/* Search & Filter Controls */}
        <div
          className="fac-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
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
              placeholder="Search faculty by name, email, or designation..."
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 pl-11 pr-9 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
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
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-600/25 border-purple-500/60 text-purple-300'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>
        </div>

        {/* Faculty Profile Cards Grid */}
        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            Loading faculty profiles...
          </div>
        ) : filteredFaculties.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-10 text-center text-slate-400 text-sm">
            No faculty members match your search criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredFaculties.map((fac, idx) => {
              const imgSrc = fac.image || fac.imageUrl;
              const dept = (fac.department || 'IT').toUpperCase();
              const roleTag = fac.designation || fac.facultyId || 'Faculty';

              return (
                <div
                  key={fac._id || idx}
                  style={{ animationDelay: `${220 + idx * 60}ms` }}
                  className="fac-reveal fac-shimmer group relative overflow-hidden rounded-3xl border border-white/10 hover:border-purple-500/45 bg-slate-900/65 backdrop-blur-xl p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-purple-950/30 flex flex-col justify-between"
                >
                  {/* Luminous Top Edge */}
                  <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-rose-500 via-purple-500 to-blue-500 opacity-75 group-hover:opacity-100 transition-opacity" />

                  <div>
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="flex items-center gap-4 min-w-0">
                        {/* Gradient Ring Avatar */}
                        <div className="relative w-14 h-14 shrink-0 rounded-2xl p-[2px] bg-gradient-to-br from-rose-500 via-purple-500 to-blue-500 shadow-lg group-hover:scale-105 transition-transform">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={fac.name}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="w-full h-full object-cover rounded-[14px] bg-slate-950"
                            />
                          ) : null}
                          <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-base font-black text-white">
                            {getInitials(fac.name)}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-lg font-black text-white truncate group-hover:text-purple-300 transition-colors">
                            {fac.name}
                          </h3>
                          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-lg bg-purple-500/15 border border-purple-500/30 text-[11px] font-bold text-purple-300">
                            {roleTag}
                          </span>
                        </div>
                      </div>

                      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-bold text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {dept}
                      </span>
                    </div>

                    {/* Contact Metadata */}
                    <div className="space-y-2.5 pt-3 border-t border-white/10">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-300 min-w-0">
                          <svg
                            className="w-4 h-4 shrink-0 text-blue-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="truncate">{fac.email}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyEmail(fac._id, fac.email)}
                          className="shrink-0 px-2 py-0.5 rounded-lg bg-white/[0.05] hover:bg-white/15 text-[11px] font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedId === fac._id ? '✓' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-white/[0.07]">
                    <button
                      type="button"
                      onClick={() => openEditModal(fac)}
                      className="px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(fac)}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Faculty Modal */}
      {editingFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-lg rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 to-blue-500 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Faculty Profile</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update designation, department, or contact email
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingFaculty(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateFaculty} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Faculty Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-purple-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-purple-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Designation / Code
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.designation}
                    onChange={(e) =>
                      setEditForm({ ...editForm, designation: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-purple-500 px-4 py-2.5 text-sm text-white outline-none"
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
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-purple-500 px-4 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Image URL (Optional)
                </label>
                <input
                  type="url"
                  value={editForm.image}
                  onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-purple-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingFaculty(null)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-xs font-bold text-white shadow-lg shadow-purple-600/30 disabled:opacity-50 cursor-pointer"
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
            <h3 className="text-xl font-black text-white">Remove Faculty Member?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to remove{' '}
              <span className="text-white font-bold">{deleteTarget.name}</span> from the
              faculty directory?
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

export default ManageFaculty;