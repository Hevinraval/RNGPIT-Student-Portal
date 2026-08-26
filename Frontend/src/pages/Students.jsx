import React, { useEffect, useState } from 'react';
import API from '../utils/axios';

function Students() {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const response = await API.get('/students/all');
                setStudents(response.data.students || []);
            } catch (err) {
                console.error(err);
                setError('Failed to load students.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const filtered = students.filter((student) => {
        const q = search.toLowerCase();
        return [student.name, student.email, student.rollNumber, student.department]
            .some((value) => String(value || '').toLowerCase().includes(q));
    });

    return (
        <div className="max-w-7xl mx-auto p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-4xl font-black">Students</h1>
                    <p className="text-slate-400 mt-2">Student directory.</p>
                </div>
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search students..."
                    className="w-full md:w-80 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {loading && <div className="text-slate-400">Loading students...</div>}
            {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 mb-6">{error}</div>}

            {!loading && !error && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950 text-slate-400 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Email</th>
                                    <th className="p-4">Roll No</th>
                                    <th className="p-4">Department</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((student) => (
                                    <tr key={student._id} className="border-t border-slate-800">
                                        <td className="p-4 flex items-center gap-3">
                                            <img
                                                src={student.image || `https://api.dicebear.com/7.x/initials/svg?seed=${student.name}`}
                                                alt={student.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                            <span className="font-bold">{student.name}</span>
                                        </td>
                                        <td className="p-4 text-slate-300">{student.email}</td>
                                        <td className="p-4 text-blue-400 font-mono">{student.rollNumber}</td>
                                        <td className="p-4 text-slate-300">{student.department}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filtered.length === 0 && <div className="p-10 text-center text-slate-400">No students found.</div>}
                </div>
            )}
        </div>
    );
}

export default Students;
