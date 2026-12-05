import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../utils/axios';

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/admin-login', { email, password });

      if (!response.data?.success) {
        setError(response.data?.message || 'Admin login failed');
        return;
      }

      const { token, user } = response.data;

      if (!token || !user) {
        setError('Login successful but user data was not returned.');
        return;
      }

      if ((user.role || '').toLowerCase() !== 'admin') {
        setError('This account does not have admin access.');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify({ ...user, role: 'admin' }));
      localStorage.setItem('role', 'admin');

      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      console.error('Admin Login Error:', err);
      setError(err.response?.data?.message || 'Invalid Admin Email or Password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 px-4">
      <div className="w-full max-w-xl rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl p-10 shadow-2xl">
        <div className="text-center mb-10">
          <div className="mx-auto w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-5xl mb-6 shadow-lg shadow-indigo-500/30">
            🛡️
          </div>
          <h1 className="text-4xl font-black text-white">Admin Login</h1>
          <p className="text-slate-300 mt-3">RNGPIT ERP Administration</p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 text-red-300 p-4 text-sm font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">ADMIN EMAIL</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 transition-all"
              placeholder="Admin password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 py-4 text-white font-black text-lg disabled:opacity-50 hover:shadow-lg hover:shadow-indigo-500/30 transition-all"
          >
            {loading ? 'Logging in...' : 'Admin Login'}
          </button>
        </form>

        <div className="text-center mt-8 text-slate-300 text-sm">
          Student account?{' '}
          <Link to="/login" className="text-blue-400 font-bold hover:text-blue-300">
            Student Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;