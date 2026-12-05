import React, { useEffect, useState } from 'react';
import API from '../../utils/axios';

function AttendanceAnalytics() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await API.get('/attendance/analytics');
                setData(response.data);
            } catch (err) {
                console.error(err);
                setError('Failed to load attendance analytics.');
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl p-6">{error}</div>;
    }

    return (
        <div className="min-h-screen text-white">
            <h1 className="text-4xl font-black mb-10">Attendance Analytics</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                    <h2 className="text-slate-400 font-semibold text-sm uppercase tracking-wider">Total Students</h2>
                    <p className="text-4xl font-black mt-3">{data?.totalStudents || 0}</p>
                </div>

                <div className="bg-emerald-950/60 border border-emerald-800/50 p-6 rounded-3xl">
                    <h2 className="text-emerald-300 font-semibold text-sm uppercase tracking-wider">Present</h2>
                    <p className="text-4xl font-black text-emerald-400 mt-3">{data?.present || 0}</p>
                </div>

                <div className="bg-rose-950/60 border border-rose-800/50 p-6 rounded-3xl">
                    <h2 className="text-rose-300 font-semibold text-sm uppercase tracking-wider">Absent</h2>
                    <p className="text-4xl font-black text-rose-400 mt-3">{data?.absent || 0}</p>
                </div>

                <div className="bg-blue-950/60 border border-blue-800/50 p-6 rounded-3xl">
                    <h2 className="text-blue-300 font-semibold text-sm uppercase tracking-wider">Attendance %</h2>
                    <p className="text-4xl font-black text-blue-400 mt-3">{data?.percentage || 0}%</p>
                </div>
            </div>
        </div>
    );
}

export default AttendanceAnalytics;