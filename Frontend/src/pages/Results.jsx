import React, { useEffect, useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import API from '../utils/axios';

function Results() {
  const [results, setResults] = useState([]);
  const [studentInfo, setStudentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    setLoading(true);
    setError('');

    try {
      const stored =
        localStorage.getItem('user') ||
        localStorage.getItem('student') ||
        localStorage.getItem('userInfo');
      let currentUser = stored ? JSON.parse(stored) : null;

      if (!currentUser?._id && !currentUser?.id) {
        const meRes = await API.get('/auth/me').catch(() => ({ data: null }));
        currentUser = meRes.data?.user || meRes.data?.student || meRes.data;
      }

      setStudentInfo(currentUser);

      const studentId = String(currentUser?._id || currentUser?.id || '');
      const userRoll = String(
        currentUser?.rollNumber || currentUser?.enrollmentNo || ''
      ).toLowerCase().trim();
      const userEmail = String(currentUser?.email || '').toLowerCase().trim();
      const userName = String(currentUser?.name || '').toLowerCase().trim();

      let fetched = [];

      // 1. Try student-specific endpoints first
      if (studentId) {
        const stuRes = await API.get(`/results/student/${studentId}`).catch(() =>
          API.get('/results/my').catch(() => null)
        );
        const list =
          stuRes?.data?.results ||
          stuRes?.data?.data ||
          (Array.isArray(stuRes?.data) ? stuRes.data : []);
        if (Array.isArray(list) && list.length > 0) {
          fetched = list;
        }
      }

      // 2. Fallback: fetch all results and match by ID, Roll/Enrollment No, Email, or Name
      if (fetched.length === 0) {
        const allRes = await API.get('/results/all').catch(() =>
          API.get('/results').catch(() => null)
        );
        const allList =
          allRes?.data?.results ||
          allRes?.data?.data ||
          (Array.isArray(allRes?.data) ? allRes.data : []);

        if (Array.isArray(allList)) {
          fetched = allList.filter((r) => {
            const stu = r.student || {};
            const rStuId = String(typeof stu === 'object' ? stu._id || stu.id || '' : stu);
            const rRoll = String(stu.rollNumber || stu.enrollmentNo || '')
              .toLowerCase()
              .trim();
            const rEmail = String(stu.email || '').toLowerCase().trim();
            const rName = String(stu.name || '').toLowerCase().trim();

            return (
              (studentId && rStuId === studentId) ||
              (userRoll && rRoll && rRoll === userRoll) ||
              (userEmail && rEmail && rEmail === userEmail) ||
              (userName && rName && rName === userName)
            );
          });
        }
      }

      // Sort by semester ascending
      fetched.sort((a, b) => Number(a.semester || 0) - Number(b.semester || 0));
      setResults(fetched);
    } catch (err) {
      console.error('Results Fetch Error:', err);
      setError(err.response?.data?.message || 'Failed to load academic results.');
    } finally {
      setLoading(false);
    }
  };

  const summary = useMemo(() => {
    if (results.length === 0) return { latestCgpa: '—', bestSgpa: '—', semesters: 0 };
    const latest = results[results.length - 1];
    const bestSgpa = Math.max(...results.map((r) => Number(r.sgpa) || 0));
    return {
      latestCgpa: latest.cgpa ?? '—',
      bestSgpa: bestSgpa > 0 ? bestSgpa : '—',
      semesters: results.length,
    };
  }, [results]);

  const downloadPDF = (result) => {
    const doc = new jsPDF();
    const student =
      (typeof result.student === 'object' && result.student) || studentInfo || {};

    // Header Banner
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 38, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('R.N.G. PATEL INSTITUTE OF TECHNOLOGY', 105, 16, { align: 'center' });

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text('Official Academic Grade Report', 105, 25, { align: 'center' });

    // Student Metadata Box
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('Student Name: ', 20, 50);
    doc.setFont('helvetica', 'normal');
    doc.text(`${student.name || 'N/A'}`, 52, 50);

    doc.setFont('helvetica', 'bold');
    doc.text('Roll / Enrollment No: ', 20, 58);
    doc.setFont('helvetica', 'normal');
    doc.text(`${student.rollNumber || student.enrollmentNo || 'N/A'}`, 62, 58);

    doc.setFont('helvetica', 'bold');
    doc.text('Department: ', 20, 66);
    doc.setFont('helvetica', 'normal');
    doc.text(`${student.department || 'N/A'}`, 48, 66);

    doc.setFont('helvetica', 'bold');
    doc.text(`Semester: ${result.semester}`, 145, 50);
    doc.text(`SGPA: ${result.sgpa}`, 145, 58);
    doc.text(`CGPA: ${result.cgpa}`, 145, 66);

    // Subjects Table
    autoTable(doc, {
      startY: 78,
      head: [['#', 'Subject Name', 'Marks Obtained', 'Status']],
      body: (result.subjects || []).map((sub, idx) => {
        const marks = Number(sub.marks ?? 0);
        return [
          idx + 1,
          sub.name || sub.subjectName || 'Subject',
          marks,
          marks >= 35 ? 'PASS' : 'FAIL',
        ];
      }),
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 10, cellPadding: 4 },
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 18;
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generated via RNGPIT ERP Portal on ${new Date().toLocaleDateString()}`, 20, finalY);

    doc.save(
      `${student.rollNumber || student.enrollmentNo || 'Student'}_Sem${result.semester}_Result.pdf`
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex flex-col items-center justify-center gap-4 p-6">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Academic Scorecards...
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      <style>{`
        @keyframes stuResFadeUp {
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
        .stu-res-reveal {
          opacity: 0;
          animation: stuResFadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .stu-res-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .stu-res-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .stu-res-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-purple-600/25 blur-[130px] stu-res-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-[130px] stu-res-orb" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 stu-res-reveal"
          style={{ animationDelay: '0ms' }}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 mb-3">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                Examination Portal • Official Transcripts
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              Academic Results
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              View semester-wise SGPA/CGPA scorecards and download verified PDF grade reports.
            </p>
          </div>

          {results.length > 0 && (
            <div className="flex flex-wrap gap-3 self-start md:self-auto">
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Cumulative CGPA
                </p>
                <p className="text-xl font-black text-blue-400">{summary.latestCgpa}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl px-4 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Peak SGPA
                </p>
                <p className="text-xl font-black text-emerald-400">{summary.bestSgpa}</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-sm font-semibold text-rose-300">
            {error}
          </div>
        )}

        {/* Semester Scorecards */}
        <div className="space-y-8">
          {results.length === 0 ? (
            <div className="stu-res-reveal rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-12 text-center shadow-2xl">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-2xl">
                📄
              </div>
              <h2 className="text-2xl font-black text-amber-300">No Results Available</h2>
              <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
                Result data has not been uploaded for your student account yet.
              </p>
            </div>
          ) : (
            results.map((item, idx) => (
              <div
                key={item._id || idx}
                style={{ animationDelay: `${100 + idx * 80}ms` }}
                className="stu-res-reveal relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl p-6 md:p-8 shadow-2xl shadow-purple-950/20"
              >
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500 via-blue-500 to-emerald-400 opacity-85" />

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-5 border-b border-white/10">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-purple-300">
                      Official Marksheet
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white mt-0.5">
                      Semester {item.semester}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 px-4 py-2 rounded-2xl font-black text-sm">
                      SGPA: {item.sgpa}
                    </div>
                    <div className="bg-blue-500/15 border border-blue-500/35 text-blue-300 px-4 py-2 rounded-2xl font-black text-sm">
                      CGPA: {item.cgpa}
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadPDF(item)}
                      className="stu-res-shimmer relative overflow-hidden bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-purple-600/30 cursor-pointer"
                    >
                      Download PDF
                    </button>
                  </div>
                </div>

                {/* Subject Marks Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(item.subjects || []).map((sub, index) => {
                    const marks = Number(sub.marks ?? 0);
                    const passed = marks >= 35;

                    return (
                      <div
                        key={index}
                        className="group rounded-2xl bg-slate-950/80 border border-white/10 hover:border-purple-500/45 p-4 transition-all duration-200 hover:-translate-y-0.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-white group-hover:text-purple-300 transition-colors">
                            {sub.name || sub.subjectName}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                              passed
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                            }`}
                          >
                            {passed ? 'PASS' : 'FAIL'}
                          </span>
                        </div>

                        <div className="mt-3 flex items-baseline justify-between">
                          <span className="text-xs text-slate-400">Marks Obtained</span>
                          <span className="text-lg font-black font-mono text-cyan-300">
                            {marks} <span className="text-xs font-normal text-slate-500">/ 100</span>
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              passed
                                ? 'bg-gradient-to-r from-purple-500 to-cyan-400'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(0, marks))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Results;