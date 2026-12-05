import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Edit / Add Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    rollNumber: '',
    department: 'IT',
    semester: 5,
    password: '',
  });

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStudents = async () => {
    try {
      const { data } = await API.get('/students/all').catch(() => API.get('/students'));
      const list = data.students || data || [];
      setStudents(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error fetching students:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load student records.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Derive unique departments for filter pills
  const departments = useMemo(() => {
    const set = new Set(
      students
        .map((s) => (s.department || '').trim().toUpperCase())
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set)];
  }, [students]);

  // Filtered students list
  const filteredStudents = useMemo(() => {
    const q = search.toLowerCase().trim();
    return students.filter((s) => {
      const dept = (s.department || '').trim().toUpperCase();
      const matchesDept = selectedDept === 'ALL' || dept === selectedDept;
      const roll = String(s.rollNumber || s.enrollmentNo || '').toLowerCase();
      const matchesQuery =
        !q ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        roll.includes(q) ||
        dept.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [students, search, selectedDept]);

  const openAddModal = () => {
    setEditingStudent(null);
    setForm({
      name: '',
      email: '',
      rollNumber: '',
      department: 'IT',
      semester: 5,
      password: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (stu) => {
    setEditingStudent(stu);
    setForm({
      name: stu.name || '',
      email: stu.email || '',
      rollNumber: stu.rollNumber || stu.enrollmentNo || '',
      department: stu.department || 'IT',
      semester: stu.semester || 5,
      password: '',
    });
    setIsModalOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        rollNumber: form.rollNumber.trim(),
        enrollmentNo: form.rollNumber.trim(),
        department: form.department.trim().toUpperCase(),
        semester: Number(form.semester),
      };

      if (editingStudent) {
        if (form.password.trim()) payload.password = form.password.trim();
        await API.put(`/students/update/${editingStudent._id}`, payload).catch(() =>
          API.put(`/students/${editingStudent._id}`, payload)
        );
        setMessage({ type: 'success', text: 'Student record updated successfully.' });
      } else {
        payload.password = form.password.trim() || 'Student@123';
        await API.post('/students/add', payload).catch(() =>
          API.post('/auth/register', payload)
        );
        setMessage({ type: 'success', text: 'New student enrolled successfully.' });
      }

      setIsModalOpen(false);
      fetchStudents();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save student record.',
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/students/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/students/${deleteTarget._id}`)
      );
      setMessage({ type: 'success', text: `${deleteTarget.name} removed from directory.` });
      setDeleteTarget(null);
      fetchStudents();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete student.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Roll No', 'Department', 'Semester'];
    const rows = filteredStudents.map((s) => [
      `"${(s.name || '').replace(/"/g, '""')}"`,
      `"${(s.email || '').replace(/"/g, '""')}"`,
      `"${s.rollNumber || s.enrollmentNo || ''}"`,
      `"${s.department || ''}"`,
      `"${s.semester || ''}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RNGPIT_Students_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'ST').toUpperCase();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes stuFadeUp {
          0% { opacity: 0; transform: translateY(18px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(18px, -16px) scale(1.07); opacity: 0.55; }
        }
        @keyframes modalPop {
          0% { opacity: 0; transform: scale(0.94) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .stu-reveal {
          opacity: 0;
          animation: stuFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .stu-orb {
          animation: orbDrift 8s ease-in-out infinite;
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] stu-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px] stu-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Top Header */}
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 stu-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
                Administration • Student Directory
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Students
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Search, filter, update, and manage enrolled student records across departments.
            </p>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-cyan-500/40 text-xs font-bold text-slate-200 backdrop-blur-xl transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              <span className="text-base leading-none">+</span> Add Student
            </button>
          </div>
        </div>

        {/* Status Toast Banner */}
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

        {/* Search & Department Filter Bar */}
        <div
          className="stu-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-xl p-4 md:p-5 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl"
          style={{ animationDelay: '90ms' }}
        >
          {/* Glowing Search Input */}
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
              placeholder="Search by name, email, or roll number..."
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 pl-11 pr-9 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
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

          {/* Department Filter Pills + Counter */}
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
                      ? 'bg-blue-600/25 border-blue-500/60 text-blue-300 shadow-sm shadow-blue-500/20'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {dept}
                </button>
              );
            })}

            <span className="ml-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-bold text-slate-300">
              Showing <span className="text-cyan-400">{filteredStudents.length}</span> of{' '}
              {students.length}
            </span>
          </div>
        </div>

        {/* Glassmorphic Data Table */}
        <div
          className="stu-reveal relative rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl shadow-blue-950/30"
          style={{ animationDelay: '180ms' }}
        >
          {/* Top Luminous Edge */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-400 opacity-80" />

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  <th className="py-4 px-6">Student</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Roll / Enrollment No</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400 text-sm">
                      Syncing student directory...
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400 text-sm">
                      No matching student records found.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu, idx) => {
                    const roll = stu.rollNumber || stu.enrollmentNo || '-';
                    const dept = (stu.department || 'IT').toUpperCase();

                    return (
                      <tr
                        key={stu._id || idx}
                        className="group hover:bg-blue-500/[0.05] transition-colors duration-200"
                      >
                        {/* Student Avatar & Name */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3.5">
                            <div className="relative w-11 h-11 rounded-2xl p-[2px] bg-gradient-to-br from-rose-500 via-purple-500 to-blue-500 shadow-md group-hover:scale-105 transition-transform">
                              <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center text-xs font-black text-white">
                                {getInitials(stu.name)}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold text-white group-hover:text-blue-300 transition-colors">
                                {stu.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {stu.semester ? `Semester ${stu.semester}` : 'Undergraduate'}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="py-4 px-6 text-sm text-slate-300">{stu.email}</td>

                        {/* Roll No Badge */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs font-mono font-bold text-blue-300">
                            {roll}
                          </span>
                        </td>

                        {/* Department Pill */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-bold text-emerald-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {dept}
                          </span>
                        </td>

                        {/* Edit / Delete Buttons */}
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(stu)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(stu)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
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

      {/* Add / Edit Student Glass Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-lg rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">
                  {editingStudent ? 'Edit Student Record' : 'Enroll New Student'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {editingStudent
                    ? 'Update academic details or credentials'
                    : 'Create a new student portal account'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Roll / Enrollment
                  </label>
                  <input
                    type="text"
                    required
                    value={form.rollNumber}
                    onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-3.5 py-2.5 text-sm text-white outline-none"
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
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  {editingStudent ? 'Reset Password (Optional)' : 'Initial Password'}
                </label>
                <input
                  type="password"
                  placeholder={editingStudent ? 'Leave blank to keep existing' : 'Default: Student@123'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl bg-slate-950/90 border border-white/10 focus:border-blue-500 px-4 py-2.5 text-sm text-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingStudent ? 'Save Changes' : 'Create Student'}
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
            <h3 className="text-xl font-black text-white">Remove Student Record?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to permanently remove{' '}
              <span className="text-white font-bold">{deleteTarget.name}</span> (
              {deleteTarget.rollNumber || deleteTarget.enrollmentNo || deleteTarget.email})?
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

export default ManageStudents;