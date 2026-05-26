import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 overflow-hidden bg-slate-50 dark:bg-slate-950">
            <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />

            <div className="max-w-4xl w-full text-center relative z-10 p-8 md:p-14 rounded-[32px] bg-white/40 dark:bg-slate-900/20 backdrop-blur-xl border border-white/40 dark:border-slate-800/40 shadow-2xl">
                <div className="flex flex-wrap justify-center gap-2 mb-6 text-[10px] font-black tracking-wider uppercase">
                    <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">SVPES Trust Managed</span>
                    <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">Approved by AICTE</span>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">Affiliated to GTU</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-4">
                    R.N.G. Patel <br />
                    <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">Institute of Technology</span>
                </h1>
                <p className="text-xs sm:text-sm font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase mb-6">
                    Bardoli-Navsari Road, Isroli, Tajpore, Gujarat
                </p>
                <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 dark:text-slate-400 font-medium mb-10 leading-relaxed">
                    Official Central ERP Operations Engine. Manage branch registries, extract student database counts, generate analytical reporting metrics, and compile structural Excel documents.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
                    <Link to="/login" className="w-full px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all duration-200">
                        Enter Workspace Portal
                    </Link>
                    <Link to="/register" className="w-full px-6 py-3.5 bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm">
                        Registration Node
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Home;