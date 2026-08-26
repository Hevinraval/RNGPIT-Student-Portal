import React from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    Database,
    GraduationCap,
    BarChart3,
    BrainCircuit,
    FileSpreadsheet,
    ArrowRight
} from 'lucide-react';

function Home() {

    return (

        <div className="min-h-screen bg-[#020617] text-white overflow-hidden relative">

            {/* BACKGROUND EFFECTS */}

            <div className="absolute inset-0 overflow-hidden">

                <div className="absolute top-[-120px] left-[-120px] w-[350px] h-[350px] bg-blue-600/20 blur-3xl rounded-full" />

                <div className="absolute bottom-[-150px] right-[-100px] w-[400px] h-[400px] bg-indigo-600/20 blur-3xl rounded-full" />

                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />

            </div>

            {/* HERO SECTION */}

            <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">

                <div className="grid lg:grid-cols-2 gap-14 items-center">

                    {/* LEFT */}

                    <div>

                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-400 text-xs font-black uppercase tracking-widest mb-6">

                            <ShieldCheck size={16} />

                            Official ERP Infrastructure

                        </div>

                        <h1 className="text-5xl md:text-7xl font-black leading-tight">

                            R.N.G. Patel

                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-500">

                                ERP PORTAL

                            </span>

                        </h1>

                        <p className="mt-8 text-slate-400 text-lg leading-relaxed max-w-2xl">

                            Advanced AI-powered campus management system for
                            student administration, analytics, authentication,
                            department monitoring, and intelligent ERP automation.

                        </p>

                        {/* BUTTONS */}

                        <div className="flex flex-wrap gap-5 mt-10">

                            <Link
                                to="/login"
                                className="group px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 transition-all duration-300 font-bold flex items-center gap-3 shadow-[0_0_40px_rgba(37,99,235,0.35)] hover:scale-105"
                            >
                                Enter Workspace
                                <ArrowRight
                                    size={18}
                                    className="group-hover:translate-x-1 transition"
                                />
                            </Link>

                            <Link
                                to="/register"
                                className="px-8 py-4 rounded-2xl border border-slate-700 hover:border-blue-500 bg-white/5 backdrop-blur-md font-bold hover:bg-blue-500/10 transition-all duration-300 hover:scale-105"
                            >
                                Register Student
                            </Link>

                        </div>

                        {/* STATS */}

                        <div className="grid grid-cols-3 gap-5 mt-14">

                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">

                                <h2 className="text-3xl font-black text-blue-400">
                                    1000+
                                </h2>

                                <p className="text-slate-400 text-sm mt-1">
                                    Students Managed
                                </p>

                            </div>

                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">

                                <h2 className="text-3xl font-black text-cyan-400">
                                    AI
                                </h2>

                                <p className="text-slate-400 text-sm mt-1">
                                    Smart ERP Engine
                                </p>

                            </div>

                            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">

                                <h2 className="text-3xl font-black text-indigo-400">
                                    24/7
                                </h2>

                                <p className="text-slate-400 text-sm mt-1">
                                    System Access
                                </p>

                            </div>

                        </div>

                    </div>

                    {/* RIGHT SIDE */}

                    <div className="relative">

                        <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full" />

                        <div className="relative p-8 rounded-[32px] border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl">

                            <div className="flex items-center justify-between mb-8">

                                <div>

                                    <h2 className="text-2xl font-black">
                                        ERP Control Core
                                    </h2>

                                    <p className="text-slate-400 text-sm mt-1">
                                        Real-Time Infrastructure
                                    </p>

                                </div>

                                <div className="w-4 h-4 rounded-full bg-green-400 animate-pulse" />

                            </div>

                            <div className="space-y-5">

                                <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-900/60 border border-white/5">

                                    <div className="flex items-center gap-4">

                                        <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                                            <Database />
                                        </div>

                                        <div>

                                            <h3 className="font-bold">
                                                Student Database
                                            </h3>

                                            <p className="text-xs text-slate-400">
                                                MongoDB Cloud Cluster
                                            </p>

                                        </div>

                                    </div>

                                    <span className="text-green-400 text-xs font-black">
                                        ACTIVE
                                    </span>

                                </div>

                                <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-900/60 border border-white/5">

                                    <div className="flex items-center gap-4">

                                        <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400">
                                            <BrainCircuit />
                                        </div>

                                        <div>

                                            <h3 className="font-bold">
                                                AI Assistant
                                            </h3>

                                            <p className="text-xs text-slate-400">
                                                Smart ERP Automation
                                            </p>

                                        </div>

                                    </div>

                                    <span className="text-green-400 text-xs font-black">
                                        ONLINE
                                    </span>

                                </div>

                                <div className="flex items-center justify-between p-5 rounded-2xl bg-slate-900/60 border border-white/5">

                                    <div className="flex items-center gap-4">

                                        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                                            <BarChart3 />
                                        </div>

                                        <div>

                                            <h3 className="font-bold">
                                                Analytics System
                                            </h3>

                                            <p className="text-xs text-slate-400">
                                                Realtime Department Metrics
                                            </p>

                                        </div>

                                    </div>

                                    <span className="text-green-400 text-xs font-black">
                                        RUNNING
                                    </span>

                                </div>

                            </div>

                            <div className="mt-8 grid grid-cols-2 gap-4">

                                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700">

                                    <GraduationCap size={32} />

                                    <h3 className="mt-4 font-black text-lg">
                                        Student Portal
                                    </h3>

                                    <p className="text-xs text-blue-100 mt-1">
                                        Registration & Management
                                    </p>

                                </div>

                                <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700">

                                    <FileSpreadsheet size={32} />

                                    <h3 className="mt-4 font-black text-lg">
                                        Excel Export
                                    </h3>

                                    <p className="text-xs text-cyan-100 mt-1">
                                        ERP Data Reporting
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </section>

        </div>
    );
}

export default Home;