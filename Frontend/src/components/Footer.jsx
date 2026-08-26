import React from 'react';

function Footer() {

    return (

        <footer className="bg-slate-950 border-t border-slate-800">

            <div className="max-w-7xl mx-auto px-6 py-10">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

                    {/* LEFT */}

                    <div>

                        <h2 className="text-2xl font-black text-white">
                            RNGPIT ERP
                        </h2>

                        <p className="text-slate-400 mt-3 text-sm leading-7">

                            AI Powered ERP Portal for
                            student management,
                            analytics, authentication,
                            and campus operations.

                        </p>

                    </div>

                    {/* CENTER */}

                    <div>

                        <h3 className="text-white font-bold mb-4 uppercase tracking-widest text-sm">
                            Quick Links
                        </h3>

                        <div className="flex flex-col gap-3">

                            <a
                                href="/"
                                className="text-slate-400 hover:text-blue-400 transition"
                            >
                                Home
                            </a>

                            <a
                                href="/login"
                                className="text-slate-400 hover:text-blue-400 transition"
                            >
                                Login
                            </a>

                            <a
                                href="/register"
                                className="text-slate-400 hover:text-blue-400 transition"
                            >
                                Register
                            </a>

                        </div>

                    </div>

                    {/* RIGHT */}

                    <div>

                        <h3 className="text-white font-bold mb-4 uppercase tracking-widest text-sm">
                            Contact
                        </h3>

                        <div className="space-y-3 text-slate-400 text-sm">

                            <p>
                                Bardoli, Gujarat
                            </p>

                            <p>
                                info@rngpit.ac.in
                            </p>

                            <p>
                                +91 8160671202
                            </p>

                        </div>

                    </div>

                </div>

                {/* BOTTOM */}

                <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">

                    <p className="text-xs text-slate-500 uppercase tracking-widest">

                        © 2026 RNGPIT ERP

                    </p>

                    <p className="text-xs uppercase tracking-widest text-slate-500">

                        Developed By

                        <span className="ml-2 text-blue-400 font-bold">

                            Hevin Raval

                        </span>

                    </p>

                </div>

            </div>

        </footer>
    );
}

export default Footer;