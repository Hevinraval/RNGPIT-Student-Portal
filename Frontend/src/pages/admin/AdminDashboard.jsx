import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, FileText, CalendarDays, BarChart3 } from 'lucide-react';
import API from '../../utils/axios';

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        departments: 0,
        faculty: 0,
        results: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [studentsResponse, facultyResponse, resultsResponse] = await Promise.all([
                    API.get('/students/analytics-data'),
                    API.get('/faculties/all'),
                    API.get('/results/all')
                ]);

                setStats({
                    totalStudents: studentsResponse.data.totalStudents || 0,
                    departments: studentsResponse.data.departmentCount || 0,
                    faculty: (facultyResponse.data.faculties || []).length,
                    results: (resultsResponse.data.results || []).length
                });
            } catch (error) {
                console.error('Admin dashboard error:', error);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const cards = [
        ['Students', stats.totalStudents, Users, 'text-blue-400'],
        ['Departments', stats.departments, GraduationCap, 'text-emerald-400'],
        ['Faculty', stats.faculty, GraduationCap, 'text-purple-400'],
        ['Results Records', stats.results, FileText, 'text-orange-400']
    ];

    return (
        <div>
            <div className="mb-10">
                <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">Administration</p>
                <h1 className="text-4xl md:text-5xl font-black mt-2">Admin Dashboard</h1>
                <p className="text-slate-400 mt-3">Manage students, faculty, academics and campus operations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                {cards.map(([label, value, Icon, tone]) => (
                    <div key={label} className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                        <Icon className={tone} size={30} />
                        <p className="text-slate-400 mt-5">{label}</p>
                        <p className="text-4xl font-black mt-2">{loading ? '...' : value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <Link to="/admin/students" className="bg-blue-600 hover:bg-blue-700 rounded-3xl p-6 transition">
                    <Users size={26} />
                    <h2 className="font-black text-xl mt-4">Manage Students</h2>
                </Link>
                <Link to="/admin/faculty" className="bg-purple-600 hover:bg-purple-700 rounded-3xl p-6 transition">
                    <GraduationCap size={26} />
                    <h2 className="font-black text-xl mt-4">Manage Faculty</h2>
                </Link>
                <Link to="/admin/manage-results" className="bg-emerald-600 hover:bg-emerald-700 rounded-3xl p-6 transition">
                    <FileText size={26} />
                    <h2 className="font-black text-xl mt-4">Manage Results</h2>
                </Link>
                <Link to="/admin/attendance-analytics" className="bg-orange-600 hover:bg-orange-700 rounded-3xl p-6 transition">
                    <CalendarDays size={26} />
                    <h2 className="font-black text-xl mt-4">Attendance Analytics</h2>
                </Link>
            </div>
        </div>
    );
}

export default AdminDashboard;
