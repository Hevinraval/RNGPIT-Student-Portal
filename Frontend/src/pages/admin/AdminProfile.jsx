import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../utils/axios';

function AdminProfile() {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const { data } = await API.get('/auth/me');
        const profileData = data.user || data.admin || data;
        if (profileData && profileData.email) {
          setAdmin(profileData);
          localStorage.setItem('user', JSON.stringify(profileData));
        }
      } catch (err) {
        console.error('Failed to fetch admin profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminProfile();
  }, []);

  const handleCopy = (label, text) => {
    if (!text || text === '-') return;
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1800);
  };

  const displayName = admin?.name || admin?.fullName || 'Administrator';
  const displayEmail = admin?.email || '-';
  const displayDepartment = admin?.department || admin?.dept || 'Administration';
  const displayRole = admin?.role
    ? admin.role.charAt(0).toUpperCase() + admin.role.slice(1)
    : 'Admin';
  const displayId =
    admin?.adminId ||
    admin?.employeeId ||
    admin?.rollNumber ||
    (admin?._id ? admin._id.slice(-8).toUpperCase() : '-');

  const credentialCards = [
    {
      key: 'email',
      label: 'Email Address',
      value: displayEmail,
      copyable: true,
      accent: 'from-blue-500 to-cyan-400',
      iconBg: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      delay: '180ms',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      value: displayDepartment,
      copyable: false,
      accent: 'from-emerald-400 to-teal-500',
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      delay: '250ms',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      key: 'role',
      label: 'System Role',
      value: displayRole,
      copyable: false,
      accent: 'from-purple-500 to-fuchsia-500',
      iconBg: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
      delay: '320ms',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      key: 'id',
      label: 'Roll / Admin ID',
      value: displayId,
      copyable: true,
      accent: 'from-amber-400 to-orange-500',
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      delay: '390ms',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
        </svg>
      ),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#030712] text-white p-6 md:p-10">
      {/* Custom Keyframe VFX */}
      <style>{`
        @keyframes profFadeUp {
          0% { opacity: 0; transform: translateY(20px) scale(0.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.35; }
          50% { transform: translate(18px, -16px) scale(1.07); opacity: 0.55; }
        }
        @keyframes haloSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes shimmerPass {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        .prof-reveal {
          opacity: 0;
          animation: profFadeUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .prof-orb {
          animation: orbFloat 8s ease-in-out infinite;
        }
        .avatar-ring {
          animation: haloSpin 6s linear infinite;
        }
        .prof-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .prof-shimmer:hover::after {
          animation: shimmerPass 0.85s ease-out;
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
      <div className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-blue-600/25 blur-[130px] prof-orb" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-purple-600/20 blur-[130px] prof-orb" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />

      {/* Page Header */}
      <div
        className="relative z-10 max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 prof-reveal"
        style={{ animationDelay: '0ms' }}
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] font-bold uppercase tracking-widest text-blue-300">
              Administration • Identity Vault
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Admin Profile
          </h1>
        </div>

        <Link
          to="/admin/dashboard"
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-blue-500/40 text-xs font-bold text-slate-200 backdrop-blur-xl transition-all"
        >
          ← Back to Command Center
        </Link>
      </div>

      {/* Main Glassmorphic Profile Container */}
      <div
        className="relative z-10 max-w-5xl mx-auto rounded-3xl border border-white/10 bg-slate-900/65 backdrop-blur-2xl overflow-hidden shadow-2xl shadow-blue-950/30 prof-reveal"
        style={{ animationDelay: '90ms' }}
      >
        {/* Top Luminous Banner */}
        <div className="relative h-36 md:h-44 bg-gradient-to-r from-blue-600/35 via-indigo-600/25 to-purple-600/35 border-b border-white/10 overflow-hidden">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="absolute right-6 top-5 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/60 border border-white/15 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span className="text-[11px] font-bold tracking-wider text-slate-200">
              RNGPIT ERP • ROOT CLEARANCE
            </span>
          </div>
        </div>

        {/* Profile Identity Header */}
        <div className="px-6 md:px-10 pb-8 md:pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 md:-mt-14 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5">
              {/* Animated Orbital Ring Avatar */}
              <div className="relative w-24 h-24 md:w-28 md:h-28 rounded-3xl p-[3px] flex items-center justify-center shadow-2xl shadow-blue-600/30">
                <div
                  className="avatar-ring absolute inset-0 rounded-3xl"
                  style={{
                    background:
                      'conic-gradient(from 0deg, #3b82f6, #8b5cf6, #06b6d4, #3b82f6)',
                  }}
                />
                <div className="relative w-full h-full rounded-[21px] bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-4xl md:text-5xl font-black text-white">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              </div>

              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-3xl md:text-4xl font-black tracking-tight text-white">
                    {displayName}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {loading ? 'Syncing...' : 'Verified Administrator'}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mt-1">
                  R.N.G. Patel Institute of Technology • Institutional Portal Admin
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-end">
              <span className="px-3.5 py-2 rounded-2xl bg-white/[0.04] border border-white/10 text-xs font-bold text-slate-300">
                Session: <span className="text-emerald-400">Active JWT</span>
              </span>
            </div>
          </div>

          {/* 4 Interactive Credential Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {credentialCards.map((card) => (
              <div
                key={card.key}
                style={{ animationDelay: card.delay }}
                className="prof-reveal prof-shimmer group relative overflow-hidden rounded-2xl border border-white/10 hover:border-white/25 bg-slate-950/75 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/30"
              >
                {/* Luminous Top Accent Line */}
                <div
                  className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${card.accent} opacity-70 group-hover:opacity-100 transition-opacity`}
                />

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 shrink-0 rounded-2xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${card.iconBg}`}
                    >
                      {card.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        {card.label}
                      </p>
                      <p className="text-base md:text-lg font-black text-white truncate mt-0.5">
                        {card.value}
                      </p>
                    </div>
                  </div>

                  {card.copyable && card.value !== '-' && (
                    <button
                      type="button"
                      onClick={() => handleCopy(card.key, card.value)}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-blue-600/30 border border-white/10 hover:border-blue-500/40 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
                    >
                      {copiedField === card.key ? '✓ Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Permissions & Security Footer Strip */}
          <div
            style={{ animationDelay: '460ms' }}
            className="prof-reveal rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Access Privileges
              </p>
              <p className="text-sm text-slate-300 mt-0.5">
                Full read/write authority over Students, Faculty, Attendance, Results, Timetables, and Campus Notices.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-bold">
                RBAC: Level 1
              </span>
              <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
                2FA Ready
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;