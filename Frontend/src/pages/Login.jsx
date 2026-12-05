import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/axios';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        email: form.email.trim(),
        password: form.password,
      };

      const { data } = await API.post('/auth/login', payload).catch((err) => {
        if (err.response?.status === 404) {
          return API.post('/students/login', payload);
        }
        throw err;
      });

      const token = data.token || data.accessToken;
      const studentUser = data.student || data.user || {
        email: payload.email,
        role: 'student',
      };

      const sessionObj = { ...studentUser, token, role: 'student' };

      if (token) {
        localStorage.setItem('token', token);
        localStorage.setItem('studentToken', token);
      }
      localStorage.setItem('role', 'student');
      localStorage.setItem('user', JSON.stringify(sessionObj));
      localStorage.setItem('userInfo', JSON.stringify(sessionObj));
      localStorage.setItem('student', JSON.stringify(sessionObj));
      navigate('/dashboard',{ replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#030712] text-white px-4 py-10">
      <style>{`
        @keyframes stuCardEnter {
          0% { opacity: 0; transform: translateY(24px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.38; }
          50% { transform: translate(20px, -18px) scale(1.08); opacity: 0.6; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        @keyframes shakeError {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          50% { transform: translateX(6px); }
          75% { transform: translateX(-4px); }
        }
        .stu-card-reveal {
          animation: stuCardEnter 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .stu-orb {
          animation: orbFloat 8s ease-in-out infinite;
        }
        .stu-shimmer::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 50%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .stu-shimmer:hover::after {
          animation: shimmerSweep 0.85s ease-out;
        }
        .error-shake {
          animation: shakeError 0.35s ease-in-out;
        }
      `}</style>

      {/* Cyber Dot Matrix & Ambient Glow Orbs */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full bg-blue-600/25 blur-[140px] stu-orb" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 h-[420px] w-[420px] rounded-full bg-cyan-500/20 blur-[140px] stu-orb" />

      {/* Glassmorphic Student Portal Card */}
      <div className="stu-card-reveal relative z-10 w-full max-w-md rounded-3xl border border-white/12 bg-slate-900/65 backdrop-blur-2xl p-8 md:p-10 shadow-2xl shadow-blue-950/30 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 opacity-90" />

        {/* Header & Admin Switcher */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/25 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-300">
              Academic Portal • Student Access
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            RNGPIT ERP
          </h1>
          <p className="text-xs font-medium text-slate-400 mt-1.5">
            Student Management Portal
          </p>

          <div className="mt-3">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-blue-500/15 border border-white/10 hover:border-blue-500/40 text-xs font-bold text-blue-400 hover:text-blue-300 transition-all"
            >
              <span>Admin Login</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        {/* Error Alert Banner */}
        {error && (
          <div className="error-shake mb-5 rounded-2xl bg-rose-500/15 border border-rose-500/35 px-4 py-3 text-xs font-semibold text-rose-300 flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              className="ml-3 opacity-75 hover:opacity-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="student@rngpit.ac.in"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 py-3.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-blue-400 hover:text-cyan-300 transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-2xl bg-slate-950/80 border border-white/10 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/20 px-4 pr-14 py-3.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-white px-1.5 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={loading}
              className="stu-shimmer relative overflow-hidden w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30 disabled:opacity-50 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>
          </div>
        </form>

        {/* Registration Link */}
        <div className="mt-7 pt-5 border-t border-white/10 text-center">
          <p className="text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;