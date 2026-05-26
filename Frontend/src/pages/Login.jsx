import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Login() {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [feedback, setFeedback] = useState('');
    const navigate = useNavigate();

    const runAuthentication = async (e) => {
        e.preventDefault();
        setFeedback('');
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/students/login`, credentials);
            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.student));
                navigate('/dashboard');
            }
        } catch (err) {
            setFeedback(err.response?.data?.message || 'Access pipeline connection broken.');
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950">
            <div className="w-full max-w-md p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-2xl">
                <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Verify Node Access</h2>
                <p className="text-xs font-bold text-slate-400 mb-6 uppercase tracking-wider">RNGPIT Autonomous Environment Entry</p>

                {feedback && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-xs mb-4">{feedback}</div>}

                <form onSubmit={runAuthentication} className="flex flex-col gap-4">
                    <input type="email" placeholder="Registrar Email" className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setCredentials({...credentials, email: e.target.value})} required />
                    <input type="password" placeholder="Access Key" className="w-full p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setCredentials({...credentials, password: e.target.value})} required />
                    <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-lg mt-2 transition-transform active:scale-95">
                        Authorize Identity
                    </button>
                </form>
                <div className="text-center text-xs text-slate-400 font-bold mt-6 uppercase tracking-wider">
                    New Node? <Link to="/register" className="text-blue-500 hover:underline">Register Entry Node</Link>
                </div>
            </div>
        </div>
    );
}
export default Login;