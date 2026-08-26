import React, { useState } from 'react';

import { useNavigate, Link } from 'react-router-dom';

import { toast } from 'react-toastify';

import API from '../utils/axios';

function Login() {

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [credentials, setCredentials] = useState({

        email: '',
        password: ''
    });

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);

        try {

            const response = await API.post(

                '/students/login',

                credentials
            );

            localStorage.setItem(
                'token',
                response.data.token
            );

            localStorage.setItem(
                'user',
                JSON.stringify(response.data.student)
            );

            toast.success('Login Successful');

            if (response.data.student?.role === 'admin') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                toast.error('Admin account detected. Please use Admin Login.');
                navigate('/admin/login', { replace: true });
            } else {
                navigate('/dashboard', { replace: true });
            }

        } catch (error) {

            toast.error(

                error.response?.data?.message ||

                'Login Failed'
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4 relative overflow-hidden">

            {/* Glow Effects */}

            <div className="absolute top-0 left-0 w-72 h-72 bg-blue-500/20 blur-3xl rounded-full"></div>

            <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-500/20 blur-3xl rounded-full"></div>

            {/* Login Card */}

            <div className="relative z-10 w-full max-w-md">

                <div className="backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-3xl p-8">

                    {/* Header */}

                    <div className="text-center mb-8">

                        <div className="w-20 h-20 mx-auto rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/40 mb-4">

                            <span className="text-3xl">🎓</span>

                        </div>

                        <h1 className="text-4xl font-black text-white tracking-tight">

                            RNGPIT ERP

                        </h1>

                        <p className="text-slate-300 mt-2 text-sm">

                            Student Management Portal

                        </p>

                        <Link
                            to="/admin/login"
                            className="inline-block mt-4 text-indigo-400 font-bold hover:text-indigo-300 text-sm"
                        >
                            Admin Login
                        </Link>

                    </div>

                    {/* Form */}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        {/* Email */}

                        <div>

                            <label className="text-xs uppercase tracking-widest text-slate-300 font-bold mb-2 block">

                                Email Address

                            </label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                required
                                value={credentials.email}
                                className="w-full p-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                onChange={(e) =>
                                    setCredentials({
                                        ...credentials,
                                        email: e.target.value
                                    })
                                }
                            />

                        </div>

                        {/* Password */}

                        <div>

                            <label className="text-xs uppercase tracking-widest text-slate-300 font-bold mb-2 block">

                                Password

                            </label>

                            <input
                                type="password"
                                placeholder="Enter password"
                                required
                                value={credentials.password}
                                className="w-full p-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                onChange={(e) =>
                                    setCredentials({
                                        ...credentials,
                                        password: e.target.value
                                    })
                                }
                            />

                        </div>

                        {/* Button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-2xl text-white font-black text-lg transition-all duration-300 shadow-lg ${
                                loading
                                    ? 'bg-slate-500 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-[1.02] hover:shadow-blue-500/40'
                            }`}
                        >

                            {
                                loading
                                    ? 'Authenticating...'
                                    : 'Login'
                            }

                        </button>

                    </form>

                    {/* Footer */}

                    <div className="mt-8 text-center">

                        <p className="text-slate-300 text-sm">

                            Don’t have an account?

                            <Link
                                to="/register"
                                className="text-blue-400 ml-2 font-bold hover:text-blue-300 transition"
                            >
                                Register
                            </Link>

                        </p>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Login;