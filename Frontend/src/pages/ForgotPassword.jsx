import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      const response = await API.post('/auth/forgot-password', { email });
      setMessage({
        type: 'success',
        text: response.data?.message || 'Password reset link sent to your email.'
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to request password reset.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4">
      <div className="w-full max-w-md backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-3xl p-8 text-white">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/40 mb-4 text-3xl">
            🔑
          </div>
          <h1 className="text-3xl font-black">Reset Password</h1>
          <p className="text-slate-300 mt-2 text-sm">
            Enter your email address to receive password recovery instructions.
          </p>
        </div>

        {message.text && (
          <div
            className={`mb-5 p-4 rounded-2xl text-sm font-semibold border ${
              message.type === 'success'
                ? 'bg-green-500/20 border-green-500/40 text-green-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs uppercase tracking-widest text-slate-300 font-bold mb-2 block">
              Registered Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full p-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl text-white font-black text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.02] shadow-lg disabled:opacity-50 transition-all"
          >
            {loading ? 'Sending Request...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-300">
          Remember your password?{' '}
          <Link to="/login" className="text-blue-400 font-bold hover:text-blue-300 ml-1">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;