import React from 'react';

function Footer() {
    return (
        <footer className="w-full bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 py-6 text-center">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    © {new Date().getFullYear()} R.N.G. Patel Institute of Technology. All Rights Reserved.
                </div>
                <div className="text-xs font-black tracking-widest uppercase text-slate-400 dark:text-slate-500">
                    Developed by <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-400">Hevin Raval</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;