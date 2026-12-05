import React, { useEffect, useState } from 'react';
import API from '../utils/axios';

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await API.get('/students/dashboard').catch(() =>
          API.get('/auth/me')
        );
        const fetchedUser =
          response.data?.user || response.data?.student || response.data;
        if (fetchedUser && typeof fetchedUser === 'object') {
          setUser(fetchedUser);
        }
      } catch (error) {
        console.error('Profile fetch error:', error);
        const cachedUser =
          localStorage.getItem('user') ||
          localStorage.getItem('student') ||
          localStorage.getItem('userInfo');
        if (cachedUser) setUser(JSON.parse(cachedUser));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard.writeText(String(value));
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1800);
  };

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || 'ST').toUpperCase();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Digital ID Card...
        </p>
      </div>
    );
  }

  const rollDisplay = user?.rollNumber || user?.enrollmentNo || 'Not Assigned';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10 flex items-center justify-center">
      {/* Custom VFX Keyframes */}
      <style>{`
        @keyframes profCardEnter {
          0% { opacity: 0; transform: translateY(22px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbDrift {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(18px, -16px) scale(1.07); opacity: 0.58; }
        }
        @keyframes bannerShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        .prof-reveal {
          animation: profCardEnter 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .prof-orb {
          animation: orbDrift 8s ease-in-out infinite;
        }
        .prof-banner {
          background-size: 200% 200%;
          animation: bannerShift 7s ease infinite;
        }
        .prof-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .prof-shimmer:hover::after {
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[135px] prof-orb" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-purple-600/25 blur-[135px] prof-orb" />

      {/* Glassmorphic Digital Student ID Card */}
      <div className="prof-reveal prof-shimmer relative z-10 w-full max-w-lg rounded-3xl overflow-hidden border border-white/15 bg-slate-900/70 backdrop-blur-2xl shadow-2xl shadow-blue-950/35">
        {/* Animated Cyber Gradient Header Banner */}
        <div className="prof-banner relative h-36 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-5 flex items-start justify-between">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/45 backdrop-blur-md border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white">
              RNGPIT Digital ID
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-slate-950/45 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-widest text-cyan-200">
            Verified Student
          </span>
        </div>

        {/* Profile Body */}
        <div className="relative px-7 md:px-9 pb-9 flex flex-col items-center">
          {/* Glowing Avatar Ring */}
          <div className="-mt-16 p-[3px] rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-purple-500 shadow-2xl shadow-indigo-500/40">
            {user?.image ? (
              <img
                src={user.image}
                alt={user?.name || 'Student'}
                className="w-28 h-28 rounded-full object-cover bg-slate-950"
              />
            ) : (
              <div className="w-28 h-28 rounded-full bg-slate-950 flex items-center justify-center text-3xl font-black tracking-tight bg-gradient-to-br from-rose-500/20 to-indigo-500/20 text-white">
                {getInitials(user?.name || 'Student')}
              </div>
            )}
          </div>

          {/* Student Name & Department Badge */}
          <h1 className="text-3xl font-black text-white mt-4 text-center tracking-tight">
            {user?.name || 'Student Name'}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <span className="px-4 py-1.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/35 text-xs font-bold uppercase tracking-widest">
              {user?.department || 'IT'}
            </span>
            {user?.semester && (
              <span className="px-3.5 py-1.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/35 text-xs font-bold uppercase tracking-wider">
                Semester {user.semester}
              </span>
            )}
          </div>

          {/* Credentials & Identity Blocks */}
          <div className="w-full mt-7 space-y-3.5">
            {/* Email Block */}
            <div className="group p-4 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-blue-500/40 transition-all flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
                  Email Address
                </p>
                <p className="text-sm md:text-base text-white font-semibold truncate">
                  {user?.email || 'Not provided'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('email', user?.email)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-blue-500/20 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-blue-300 transition-all cursor-pointer"
              >
                {copiedField === 'email' ? 'Copied!' : 'Copy'}
              </button>
            </div>

            {/* Roll / Enrollment Number Block */}
            <div className="group p-4 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-cyan-500/40 transition-all flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
                  Roll / Enrollment Number
                </p>
                <p className="text-sm md:text-base text-cyan-300 font-bold font-mono">
                  {rollDisplay}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('roll', rollDisplay)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/20 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-cyan-300 transition-all cursor-pointer"
              >
                {copiedField === 'roll' ? 'Copied!' : 'Copy'}
              </button>
            </div>

            {/* Role & Account Status Block */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
                  Portal Role
                </p>
                <p className="text-sm font-black uppercase tracking-wider text-emerald-400">
                  {user?.role || 'STUDENT'}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;