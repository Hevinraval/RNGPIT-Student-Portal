import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageResults() {
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectsList, setSubjectsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedSem, setSelectedSem] = useState('ALL');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Add Result Form State
  const [form, setForm] = useState({
    student: '',
    semester: 5,
    sgpa: '',
    cgpa: '',
    subjects: [{ name: '', marks: '' }],
  });

  // Edit Modal State
  const [editingResult, setEditingResult] = useState(null);
  const [editForm, setEditForm] = useState({
    student: '',
    semester: 5,
    sgpa: '',
    cgpa: '',
    subjects: [{ name: '', marks: '' }],
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAllData = async () => {
    try {
      const [resData, stuData, subData] = await Promise.all([
        API.get('/results/all').catch(() => API.get('/results')),
        API.get('/students/all').catch(() => API.get('/students')),
        API.get('/subjects/all').catch(() => ({ data: { subjects: [] } })),
      ]);

      const fetchedResults = resData.data.results || resData.data || [];
      const fetchedStudents = stuData.data.students || stuData.data || [];
      const fetchedSubjects = subData.data.subjects || subData.data || [];

      setResults(Array.isArray(fetchedResults) ? fetchedResults : []);
      setStudents(Array.isArray(fetchedStudents) ? fetchedStudents : []);
      setSubjectsList(Array.isArray(fetchedSubjects) ? fetchedSubjects : []);
    } catch (err) {
      console.error('Error loading results:', err);
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load student results.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Resolve Student details even if backend returns an unpopulated ObjectId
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

  // Normalize subjects array across different schema formats
  const normalizeSubjects = (subArray = []) => {
    if (!Array.isArray(subArray)) return [];
    return subArray.map((item) => ({
      name: item.name || item.subjectName || item.subject?.name || 'Subject',
      marks: item.marks ?? item.score ?? 0,
    }));
  };

  // Dynamic Subject Row Handlers (Add Form)
  const addSubjectRow = () => {
    setForm((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { name: '', marks: '' }],
    }));
  };

  const removeSubjectRow = (index) => {
    setForm((prev) => ({
      ...prev,
      subjects:
        prev.subjects.length > 1
          ? prev.subjects.filter((_, i) => i !== index)
          : [{ name: '', marks: '' }],
    }));
  };

  const updateSubjectRow = (index, field, value) => {
    setForm((prev) => {
      const updated = [...prev.subjects];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, subjects: updated };
    });
  };

  const handleAddResult = async (e) => {
    e.preventDefault();
    if (!form.student) {
      setMessage({ type: 'error', text: 'Please select a student first.' });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      const cleanedSubjects = form.subjects
        .filter((s) => s.name.trim() !== '')
        .map((s) => ({
          name: s.name.trim(),
          subjectName: s.name.trim(),
          marks: Number(s.marks) || 0,
        }));

      const payload = {
        student: form.student,
        studentId: form.student,
        semester: Number(form.semester),
        sgpa: Number(form.sgpa),
        cgpa: Number(form.cgpa),
        subjects: cleanedSubjects,
      };

      await API.post('/results/add', payload).catch(() => API.post('/results', payload));

      setForm({
        student: '',
        semester: form.semester,
        sgpa: '',
        cgpa: '',
        subjects: [{ name: '', marks: '' }],
      });
      setMessage({ type: 'success', text: 'Student result published successfully!' });
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to publish result.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Edit Modal Handlers
  const openEditModal = (res) => {
    const stuId = typeof res.student === 'object' ? res.student?._id : res.student;
    const normSubs = normalizeSubjects(res.subjects);
    setEditingResult(res);
    setEditForm({
      student: stuId || '',
      semester: res.semester || 5,
      sgpa: res.sgpa ?? '',
      cgpa: res.cgpa ?? '',
      subjects:
        normSubs.length > 0
          ? normSubs.map((s) => ({ name: s.name, marks: String(s.marks) }))
          : [{ name: '', marks: '' }],
    });
  };

  const addEditSubjectRow = () => {
    setEditForm((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { name: '', marks: '' }],
    }));
  };

  const removeEditSubjectRow = (index) => {
    setEditForm((prev) => ({
      ...prev,
      subjects:
        prev.subjects.length > 1
          ? prev.subjects.filter((_, i) => i !== index)
          : [{ name: '', marks: '' }],
    }));
  };

  const updateEditSubjectRow = (index, field, value) => {
    setEditForm((prev) => {
      const updated = [...prev.subjects];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, subjects: updated };
    });
  };

  const handleUpdateResult = async (e) => {
    e.preventDefault();
    if (!editingResult) return;
    setSavingEdit(true);
    setMessage({ type: '', text: '' });

    try {
      const cleanedSubjects = editForm.subjects
        .filter((s) => s.name.trim() !== '')
        .map((s) => ({
          name: s.name.trim(),
          subjectName: s.name.trim(),
          marks: Number(s.marks) || 0,
        }));

      const payload = {
        student: editForm.student,
        semester: Number(editForm.semester),
        sgpa: Number(editForm.sgpa),
        cgpa: Number(editForm.cgpa),
        subjects: cleanedSubjects,
      };

      await API.put(`/results/update/${editingResult._id}`, payload).catch(() =>
        API.put(`/results/${editingResult._id}`, payload)
      );

      setEditingResult(null);
      setMessage({ type: 'success', text: 'Result record updated successfully.' });
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update result.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await API.delete(`/results/delete/${deleteTarget._id}`).catch(() =>
        API.delete(`/results/${deleteTarget._id}`)
      );
      setMessage({ type: 'success', text: 'Result record deleted.' });
      setDeleteTarget(null);
      fetchAllData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete result.',
      });
    } finally {
      setDeleting(false);
    }
  };

  // Generate Official Printable / Save-as-PDF Grade Card
  const handleDownloadPDF = (res) => {
    const stu = resolveStudent(res.student);
    const subs = normalizeSubjects(res.subjects);
    const printWin = window.open('', '_blank', 'width=850,height=700');
    if (!printWin) return;

    const rowsHtml = subs
      .map(
        (s, idx) => `
        <tr>
          <td style="padding:10px;border:1px solid #cbd5e1;">${idx + 1}</td>
          <td style="padding:10px;border:1px solid #cbd5e1;font-weight:600;">${s.name}</td>
          <td style="padding:10px;border:1px solid #cbd5e1;text-align:center;">100</td>
          <td style="padding:10px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">${s.marks}</td>
        </tr>`
      )
      .join('');

    printWin.document.write(`
      <html>
        <head>
          <title>Grade Card - ${stu.name}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 36px; color: #0f172a; }
            .header { border-bottom: 3px solid #1e3a8a; padding-bottom: 16px; margin-bottom: 24px; }
            .title { font-size: 22px; font-weight: 800; color: #1e3a8a; margin: 0; }
            .sub { font-size: 13px; color: #475569; margin-top: 4px; }
            .meta { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
            th { background: #f1f5f9; padding: 10px; border: 1px solid #cbd5e1; text-align: left; }
            .summary { margin-top: 24px; display: flex; gap: 24px; font-size: 16px; font-weight: 700; }
            .pill { background: #eff6ff; border: 1px solid #bfdbfe; padding: 10px 18px; border-radius: 8px; color: #1d4ed8; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">R.N.G. Patel Institute of Technology (RNGPIT)</h1>
            <div class="sub">Official Semester Examination Statement of Marks</div>
          </div>
          <div class="meta">
            <div><strong>Student Name:</strong> ${stu.name}</div>
            <div><strong>Enrollment / Roll No:</strong> ${stu.roll || 'N/A'}</div>
            <div><strong>Semester:</strong> ${res.semester}</div>
          </div>
          <table>
            <thead>
              <tr>
                <th style="width:60px;">#</th>
                <th>Subject Name</th>
                <th style="width:120px;text-align:center;">Max Marks</th>
                <th style="width:130px;text-align:center;">Marks Obtained</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="summary">
            <div class="pill">SGPA: ${res.sgpa}</div>
            <div class="pill">CGPA: ${res.cgpa}</div>
          </div>
          <script>window.onload = () => { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  const semesters = useMemo(() => {
    const set = new Set(
      results
        .map((r) => (r.semester !== undefined && r.semester !== null ? String(r.semester) : ''))
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(set).sort((a, b) => Number(a) - Number(b))];
  }, [results]);

  const filteredResults = useMemo(() => {
    const q = search.toLowerCase().trim();
    return results.filter((r) => {
      const stu = resolveStudent(r.student);
      const sem = String(r.semester || '');
      const subs = normalizeSubjects(r.subjects);

      const matchesSem = selectedSem === 'ALL' || sem === selectedSem;
      const matchesQuery =
        !q ||
        stu.name.toLowerCase().includes(q) ||
        String(stu.roll).toLowerCase().includes(q) ||
        subs.some((s) => s.name.toLowerCase().includes(q));

      return matchesSem && matchesQuery;
    });
  }, [results, search, selectedSem, students]);

  const selectedPreviewStudent = resolveStudent(form.student);

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'ST').toUpperCase();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes resFadeUp {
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
        .res-reveal {
          opacity: 0;
          animation: resFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .res-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .res-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .res-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-purple-600/25 blur-[130px] res-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-[130px] res-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-blue-600/20 blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 res-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                Administration • Examination & Grading
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Manage Results
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Publish semester SGPA/CGPA scorecards, record subject marks, and generate official PDF grade sheets.
            </p>
          </div>

          <div className="self-start md:self-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Published Scorecards
            </p>
            <p className="text-lg font-black text-emerald-400">
              {results.length} {results.length === 1 ? 'Record' : 'Records'}
            </p>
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

        {/* Glassmorphic Add New Student Result Card */}
        <div
          className="res-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 mb-8 shadow-2xl shadow-purple-950/20"
          style={{ animationDelay: '90ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-400 opacity-85" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-white">Add New Student Result</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select an enrolled student, enter GPA metrics, and append subject-wise marks
              </p>
            </div>

            {/* Live Grade Card Preview Pill */}
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-950/80 border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-emerald-500 flex items-center justify-center text-xs font-black text-white">
                {getInitials(form.student ? selectedPreviewStudent.name : 'ST')}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-200">
                  {form.student ? selectedPreviewStudent.name : 'Student Scorecard'}
                </p>
                <p className="text-[11px] text-slate-400">
                  Sem {form.semester || 5} • SGPA{' '}
                  <span className="text-emerald-400 font-bold">{form.sgpa || '0.0'}</span> • CGPA{' '}
                  <span className="text-blue-400 font-bold">{form.cgpa || '0.0'}</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddResult} className="space-y-6">
            {/* Top 2x2 Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Select Student
                </label>
                <select
                  value={form.student}
                  onChange={(e) => setForm({ ...form, student: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 px-4 py-3 text-sm text-white outline-none transition-all cursor-pointer"
                  required
                >
                  <option value="">-- Choose Enrolled Student --</option>
                  {students.map((stu) => (
                    <option key={stu._id} value={stu._id}>
                      {stu.name} ({stu.rollNumber || stu.enrollmentNo || stu.email})
                    </option>
                  ))}
                </select>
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
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 focus:ring-2 focus:ring-purple-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  SGPA (0.00 – 10.00)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 9.50"
                  value={form.sgpa}
                  onChange={(e) => setForm({ ...form, sgpa: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  CGPA (0.00 – 10.00)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="e.g. 9.25"
                  value={form.cgpa}
                  onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                  className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  required
                />
              </div>
            </div>

            {/* Dynamic Subjects & Marks Section */}
            <div className="pt-2 border-t border-white/10">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
                    Subjects & Marks
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Add each course and its corresponding marks out of 100
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addSubjectRow}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/35 text-xs font-bold text-blue-300 transition-all cursor-pointer"
                >
                  <span>+</span> Add Subject
                </button>
              </div>

              <datalist id="result-subject-options">
                {subjectsList.map((sub) => (
                  <option key={sub._id} value={sub.name} />
                ))}
              </datalist>

              <div className="space-y-3">
                {form.subjects.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                  >
                    <div className="sm:col-span-7">
                      <input
                        list="result-subject-options"
                        type="text"
                        placeholder="Subject Name (e.g. DAV or AI)"
                        value={row.name}
                        onChange={(e) => updateSubjectRow(idx, 'name', e.target.value)}
                        className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="Marks (0 - 100)"
                        value={row.marks}
                        onChange={(e) => updateSubjectRow(idx, 'marks', e.target.value)}
                        className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-purple-500/60 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeSubjectRow(idx)}
                        title="Remove Subject Row"
                        className="w-full sm:w-11 h-10 rounded-xl bg-rose-500/15 hover:bg-rose-600 border border-rose-500/35 text-rose-300 hover:text-white font-bold transition-all cursor-pointer flex items-center justify-center"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="res-shimmer relative overflow-hidden px-7 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Publishing Result...' : '+ Add Result'}
              </button>
            </div>
          </form>
        </div>

        {/* Search & Semester Filter Bar */}
        <div
          className="res-reveal rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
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
              placeholder="Search results by student name, roll no, or subject..."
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
            {semesters.map((sem) => {
              const active = selectedSem === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setSelectedSem(sem)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-purple-600/25 border-purple-500/60 text-purple-300'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {sem === 'ALL' ? 'All Semesters' : `Sem ${sem}`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Glassmorphic Results Table */}
        <div
          className="res-reveal relative rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl shadow-purple-950/25"
          style={{ animationDelay: '250ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-400 opacity-80" />

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60 text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  <th className="py-4 px-6">Student</th>
                  <th className="py-4 px-6">Semester</th>
                  <th className="py-4 px-6">SGPA</th>
                  <th className="py-4 px-6">CGPA</th>
                  <th className="py-4 px-6">Subjects & Marks</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 text-sm">
                      Loading examination results...
                    </td>
                  </tr>
                ) : filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-400 text-sm">
                      No matching student results found.
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((res, idx) => {
                    const stu = resolveStudent(res.student);
                    const subs = normalizeSubjects(res.subjects);

                    return (
                      <tr
                        key={res._id || idx}
                        className="group hover:bg-purple-500/[0.05] transition-colors duration-200"
                      >
                        {/* Student Avatar & Name */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl p-[2px] bg-gradient-to-br from-rose-500 via-purple-500 to-blue-500 shrink-0">
                              <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center text-xs font-black text-white">
                                {getInitials(stu.name)}
                              </div>
                            </div>
                            <div>
                              <p className="font-bold text-white group-hover:text-purple-300 transition-colors">
                                {stu.name}
                              </p>
                              {stu.roll && (
                                <p className="text-xs font-mono text-slate-400">{stu.roll}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Semester */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-slate-200">
                            Sem {res.semester}
                          </span>
                        </td>

                        {/* SGPA Pill */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-black text-emerald-300">
                            {res.sgpa}
                          </span>
                        </td>

                        {/* CGPA Pill */}
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl bg-blue-500/15 border border-blue-500/30 text-xs font-black text-blue-300">
                            {res.cgpa}
                          </span>
                        </td>

                        {/* Subject-Marks Chips */}
                        <td className="py-4 px-6">
                          <div className="flex flex-wrap gap-1.5">
                            {subs.length > 0 ? (
                              subs.map((s, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/90 border border-white/10 text-xs text-slate-300"
                                >
                                  <span className="font-semibold text-white">{s.name}:</span>
                                  <span className="font-mono font-bold text-cyan-300">
                                    {s.marks}
                                  </span>
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-500">No subjects listed</span>
                            )}
                          </div>
                        </td>

                        {/* PDF / Edit / Delete Action Buttons */}
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleDownloadPDF(res)}
                              className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 border border-purple-500/40 text-purple-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                            >
                              PDF
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(res)}
                              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500 border border-amber-500/40 text-amber-300 hover:text-slate-950 text-xs font-bold transition-all cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(res)}
                              className="px-3 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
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

      {/* Edit Result Modal */}
      {editingResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="modal-enter relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-slate-900/95 p-7 shadow-2xl">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400 via-purple-500 to-blue-500 rounded-t-3xl" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-white">Edit Student Result</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Modify semester GPA or subject marks
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingResult(null)}
                className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/15 flex items-center justify-center text-slate-300 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateResult} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    SGPA
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={editForm.sgpa}
                    onChange={(e) => setEditForm({ ...editForm, sgpa: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    CGPA
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    value={editForm.cgpa}
                    onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })}
                    className="w-full rounded-xl bg-slate-950/90 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Subjects & Marks
                  </span>
                  <button
                    type="button"
                    onClick={addEditSubjectRow}
                    className="px-3 py-1 rounded-lg bg-blue-500/15 border border-blue-500/35 text-xs font-bold text-blue-300 cursor-pointer"
                  >
                    + Add Subject
                  </button>
                </div>

                <div className="space-y-2.5">
                  {editForm.subjects.map((row, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2.5 items-center">
                      <input
                        type="text"
                        required
                        placeholder="Subject Name"
                        value={row.name}
                        onChange={(e) =>
                          updateEditSubjectRow(idx, 'name', e.target.value)
                        }
                        className="col-span-7 rounded-xl bg-slate-950/90 border border-white/10 px-3.5 py-2 text-sm text-white outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        required
                        placeholder="Marks"
                        value={row.marks}
                        onChange={(e) =>
                          updateEditSubjectRow(idx, 'marks', e.target.value)
                        }
                        className="col-span-4 rounded-xl bg-slate-950/90 border border-white/10 px-3.5 py-2 text-sm text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeEditSubjectRow(idx)}
                        className="col-span-1 h-9 rounded-xl bg-rose-500/15 hover:bg-rose-600 border border-rose-500/35 text-rose-300 hover:text-white text-xs font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingResult(null)}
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
            <h3 className="text-xl font-black text-white">Delete Result Record?</h3>
            <p className="text-sm text-slate-400 mt-2">
              Are you sure you want to permanently remove Semester {deleteTarget.semester}{' '}
              results for{' '}
              <span className="text-white font-bold">
                {resolveStudent(deleteTarget.student).name}
              </span>
              ?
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

export default ManageResults;