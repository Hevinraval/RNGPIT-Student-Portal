import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, MapPin, Mail, Phone } from 'lucide-react';

function Footer() {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 text-slate-400">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* LEFT SECTION */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
                <GraduationCap size={22} />
              </div>
              <h2 className="text-2xl font-black text-white">RNGPIT ERP</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              AI Powered ERP Portal for student management, academic analytics, authentication, and smart campus operations.
            </p>
          </div>

          {/* CENTER SECTION */}
          <div>
            <h3 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">
              Quick Links
            </h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <Link to="/" className="hover:text-blue-400 transition-colors">
                Home
              </Link>
              <Link to="/login" className="hover:text-blue-400 transition-colors">
                Login
              </Link>
              <Link to="/register" className="hover:text-blue-400 transition-colors">
                Register
              </Link>
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div>
            <h3 className="text-white font-bold mb-4 uppercase tracking-widest text-xs">
              Contact Us
            </h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2">
                <MapPin size={16} className="text-blue-400" />
                Bardoli, Gujarat, India
              </p>
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-blue-400" />
                info@rngpit.ac.in
              </p>
              <p className="flex items-center gap-2">
                <Phone size={16} className="text-blue-400" />
                +91 8160671202
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM COPYRIGHT */}
        <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs uppercase tracking-widest text-slate-500">
            © {new Date().getFullYear()} RNGPIT ERP. All Rights Reserved.
          </p>
          <p className="text-xs uppercase tracking-widest text-slate-500">
            Developed By{' '}
            <span className="text-blue-400 font-bold ml-1">Hevin Raval</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;