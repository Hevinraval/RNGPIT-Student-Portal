import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ShieldCheck,
    ArrowRight,
    UserPlus,
    Database,
    Bot,
    BarChart3,
    GraduationCap,
    FileSpreadsheet,
    Sparkles,
    Lock,
    Activity,
    Layers
} from 'lucide-react';

// Animation Variants
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.15
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 100, damping: 18 }
    }
};

function Home() {
    // Interactive Mouse Spotlight coordinates for the Control Core panel
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        });
    };

    const telemetryNodes = [
        {
            title: 'Student Database',
            subtitle: 'MongoDB Cloud Cluster',
            status: 'ACTIVE',
            icon: Database,
            accent: 'text-blue-400',
            bgAccent: 'bg-blue-500/10 border-blue-500/20',
            badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
        },
        {
            title: 'AI Assistant',
            subtitle: 'Smart ERP Automation',
            status: 'ONLINE',
            icon: Bot,
            accent: 'text-cyan-400',
            bgAccent: 'bg-cyan-500/10 border-cyan-500/20',
            badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25'
        },
        {
            title: 'Analytics System',
            subtitle: 'Realtime Department Metrics',
            status: 'RUNNING',
            icon: BarChart3,
            accent: 'text-indigo-400',
            bgAccent: 'bg-indigo-500/10 border-indigo-500/20',
            badgeColor: 'text-blue-400 bg-blue-500/10 border-blue-500/25'
        }
    ];

    const stats = [
        { value: '1000+', label: 'Students Managed', color: 'text-white' },
        { value: 'AI', label: 'Smart ERP Engine', color: 'text-cyan-400' },
        { value: '24/7', label: 'System Access', color: 'text-indigo-400' }
    ];

    return (
        <div className="relative min-h-screen bg-[#030712] text-slate-100 overflow-hidden selection:bg-blue-500/30 selection:text-blue-200">
            {/* ==========================================
                AMBIENT VFX & ARCHITECTURAL GRID
            ========================================== */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* Architectural Grid with Radial Fade */}
                <div
                    className="absolute inset-0 opacity-[0.18]"
                    style={{
                        backgroundImage:
                            'linear-gradient(to right, rgba(148, 163, 184, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.15) 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                        maskImage: 'radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)',
                        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 40%, #000 40%, transparent 100%)'
                    }}
                />

                {/* Animated Aurora Glow Orbs */}
                <motion.div
                    animate={{
                        scale: [1, 1.15, 1],
                        opacity: [0.22, 0.35, 0.22],
                        x: [0, 30, 0],
                        y: [0, -20, 0]
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-blue-600/30 blur-[130px]"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.18, 0.3, 0.18],
                        x: [0, -40, 0],
                        y: [0, 30, 0]
                    }}
                    transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    className="absolute top-1/3 -right-32 w-[500px] h-[500px] rounded-full bg-cyan-500/25 blur-[140px]"
                />
            </div>

            {/* ==========================================
                FLOATING GLASS NAVIGATION BAR
            ========================================== */}
            <motion.header
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="relative z-20 max-w-7xl mx-auto px-6 pt-6"
            >
                <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 p-[1px] shadow-lg shadow-blue-500/20">
                            <div className="w-full h-full bg-slate-950 rounded-[11px] flex items-center justify-center">
                                <Layers className="text-cyan-400" size={20} />
                            </div>
                        </div>
                        <div>
                            <span className="font-black tracking-tight text-white text-lg block leading-none">
                                RNGPIT
                            </span>
                            <span className="text-[11px] font-semibold tracking-widest text-slate-400 uppercase">
                                Campus Cloud
                            </span>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-xs text-slate-300">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        All ERP Microservices Operational
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/admin/login"
                            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/[0.05] transition"
                        >
                            <Lock size={14} className="text-slate-400" />
                            Admin
                        </Link>
                        <Link
                            to="/login"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-white text-slate-950 hover:bg-blue-50 transition shadow-md"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </motion.header>

            {/* ==========================================
                MAIN HERO & INTERACTIVE CONTROL CORE
            ========================================== */}
            <main className="relative z-10 max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20">
                <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
                    {/* LEFT COLUMN: TYPOGRAPHY, CTAs & METRICS */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="lg:col-span-6 space-y-8"
                    >
                        {/* Top Pill Badge */}
                        <motion.div variants={itemVariants}>
                            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/20 backdrop-blur-md shadow-inner">
                                <ShieldCheck size={15} className="text-cyan-400" />
                                <span className="text-xs font-bold tracking-[0.18em] text-blue-300 uppercase">
                                    Official ERP Infrastructure
                                </span>
                            </div>
                        </motion.div>

                        {/* Hero Headline */}
                        <motion.div variants={itemVariants} className="space-y-3">
                            <h1 className="text-5xl sm:text-6xl xl:text-[64px] font-black tracking-tight leading-[1.05] text-white">
                                R.N.G. Patel
                                <span className="block mt-1 bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                                    ERP PORTAL
                                </span>
                            </h1>
                            <p className="text-slate-400 text-lg leading-relaxed max-w-xl pt-2 font-normal">
                                Next-generation AI-powered campus operating system for unified student administration, real-time analytics, and intelligent academic workflows.
                            </p>
                        </motion.div>

                        {/* Primary & Secondary Action Buttons */}
                        <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-4 pt-1">
                            <Link to="/login">
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="group relative inline-flex items-center gap-3 px-7 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:shadow-[0_0_40px_rgba(56,189,248,0.55)] border border-blue-400/30 transition-all cursor-pointer"
                                >
                                    <span>Enter Workspace</span>
                                    <ArrowRight
                                        size={18}
                                        className="transition-transform duration-300 group-hover:translate-x-1"
                                    />
                                </motion.button>
                            </Link>

                            <Link to="/register">
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl font-bold text-slate-200 bg-slate-900/70 hover:bg-slate-800/80 border border-white/10 hover:border-white/20 backdrop-blur-xl transition-all cursor-pointer"
                                >
                                    <UserPlus size={18} className="text-cyan-400" />
                                    <span>Register Student</span>
                                </motion.button>
                            </Link>
                        </motion.div>

                        {/* KPI Glass Cards */}
                        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4 pt-4">
                            {stats.map((stat, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ y: -4 }}
                                    className="relative group rounded-2xl bg-slate-900/50 backdrop-blur-xl p-5 border border-white/[0.08] hover:border-cyan-500/30 transition-colors overflow-hidden"
                                >
                                    {/* Top-edge specular highlight */}
                                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                                    <p className={`text-2xl sm:text-3xl font-black tracking-tight ${stat.color}`}>
                                        {stat.value}
                                    </p>
                                    <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
                                        {stat.label}
                                    </p>
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* RIGHT COLUMN: INTERACTIVE GLASSMORPHIC CONTROL CORE */}
                    <motion.div
                        initial={{ opacity: 0, x: 30, scale: 0.97 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                        className="lg:col-span-6"
                    >
                        <div
                            onMouseMove={handleMouseMove}
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                            className="relative rounded-[32px] bg-slate-900/60 backdrop-blur-2xl border border-white/[0.1] p-6 sm:p-8 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.75)] overflow-hidden"
                        >
                            {/* Top Specular Edge Reflection */}
                            <div className="absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

                            {/* Interactive Cursor Spotlight VFX */}
                            <div
                                className="pointer-events-none absolute -inset-px rounded-[32px] transition-opacity duration-300"
                                style={{
                                    opacity: isHovered ? 1 : 0,
                                    background: `radial-gradient(450px circle at ${mousePos.x}px ${mousePos.y}px, rgba(56, 189, 248, 0.12), transparent 70%)`
                                }}
                            />

                            {/* Control Core Header */}
                            <div className="relative flex items-center justify-between pb-6 border-b border-white/[0.07]">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Activity size={18} className="text-cyan-400" />
                                        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                            ERP Control Core
                                        </h2>
                                    </div>
                                    <p className="text-sm text-slate-400 mt-1">
                                        Real-Time Infrastructure & Telemetry
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                    <span className="relative flex h-2.5 w-2.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                                    </span>
                                    <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase">
                                        Live
                                    </span>
                                </div>
                            </div>

                            {/* Live Telemetry Module Rows */}
                            <div className="relative space-y-3.5 my-6">
                                {telemetryNodes.map((node, index) => {
                                    const Icon = node.icon;
                                    return (
                                        <motion.div
                                            key={node.title}
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.35 + index * 0.1 }}
                                            whileHover={{ x: 4 }}
                                            className="group flex items-center justify-between p-4 rounded-2xl bg-slate-950/60 hover:bg-slate-950/90 border border-white/[0.06] hover:border-white/[0.15] transition-all"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div
                                                    className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${node.bgAccent}`}
                                                >
                                                    <Icon className={node.accent} size={22} />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-white text-base">
                                                        {node.title}
                                                    </h3>
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        {node.subtitle}
                                                    </p>
                                                </div>
                                            </div>

                                            <span
                                                className={`px-3 py-1 rounded-lg border text-[11px] font-extrabold tracking-wider ${node.badgeColor}`}
                                            >
                                                {node.status}
                                            </span>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Bottom Quick-Launch Bento Cards */}
                            <div className="relative grid sm:grid-cols-2 gap-4 pt-2">
                                <Link to="/login" className="block group">
                                    <motion.div
                                        whileHover={{ y: -4, scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        className="relative h-full rounded-2xl p-5 bg-gradient-to-br from-indigo-600 via-blue-600 to-blue-700 border border-white/20 shadow-lg shadow-blue-900/40 overflow-hidden"
                                    >
                                        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 blur-xl group-hover:scale-150 transition-transform duration-500" />
                                        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-4">
                                            <GraduationCap className="text-white" size={22} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="font-black text-white text-lg">
                                                    Student Portal
                                                </h4>
                                                <p className="text-xs text-blue-100/80 mt-0.5">
                                                    Registration & Management
                                                </p>
                                            </div>
                                            <ArrowRight
                                                size={18}
                                                className="text-white/80 group-hover:translate-x-1 transition-transform"
                                            />
                                        </div>
                                    </motion.div>
                                </Link>

                                <Link to="/admin/login" className="block group">
                                    <motion.div
                                        whileHover={{ y: -4, scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        className="relative h-full rounded-2xl p-5 bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-700 border border-white/20 shadow-lg shadow-cyan-900/40 overflow-hidden"
                                    >
                                        <div className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 blur-xl group-hover:scale-150 transition-transform duration-500" />
                                        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-4">
                                            <FileSpreadsheet className="text-white" size={22} />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <h4 className="font-black text-white text-lg">
                                                    Excel Export
                                                </h4>
                                                <p className="text-xs text-cyan-100/80 mt-0.5">
                                                    ERP Data & Reporting
                                                </p>
                                            </div>
                                            <Sparkles
                                                size={18}
                                                className="text-white/80 group-hover:rotate-12 transition-transform"
                                            />
                                        </div>
                                    </motion.div>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}

export default Home;