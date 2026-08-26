import React, { useEffect, useMemo, useState } from 'react';
import API from '../../utils/axios';

function ManageStudents() {
    const [students, setStudents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingStudent, setEditingStudent] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', rollNumber: '', department: '' });

    const fetchStudents = async () => {
        try {
            const response = await API.get('/students/all');
            setStudents(response.data.students || []);
            setError('');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to load students.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStudents(); }, []);

    const openEdit = (student) => {
        setEditingStudent(student);
        setFormData({
            name: student.name || '',
            email: student.email || '',
            rollNumber: student.rollNumber || '',
            department: student.department || ''
        });
    };

    const updateStudent = async (event) => {
        event.preventDefault();
        if (!editingStudent) return;

        try {
            await API.put(`/students/update/${editingStudent._id}`, formData);
            setEditingStudent(null);
            await fetchStudents();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to update student.');
        }
    };

    const deleteStudent = async (id) => {
        if (!window.confirm('Delete this student?')) return;

        try {
            await API.delete(`/students/delete/${id}`);
            await fetchStudents();
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to delete student.');
        }
    };

    const filteredStudents = useMemo(() => {
        const query = search.toLowerCase().trim();
        if (!query) return students;
        return students.filter((student) =>
            [student.name, student.email, student.rollNumber, student.department]
                .some((value) => String(value || '').toLowerCase().includes(query))
        );
    }, [students, search]);

    return (
        <div>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
                <div>
                    <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">Administration</p>
                    <h1 className="text-4xl font-black mt-2">Manage Students</h1>
                    <p className="text-slate-400 mt-2">Edit, search and remove student records.</p>
                </div>
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search students..."
                    className="w-full lg:w-80 bg-slate-900 border border-slate-800 px-4 py-3 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {error && <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-300 rounded-2xl p-4">{error}</div>}

            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
                {loading ? (
                    <div className="p-12 text-center text-slate-400">Loading students...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950 text-slate-400 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Email</th>
                                    <th className="p-4">Roll No</th>
                                    <th className="p-4">Department</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((student) => (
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
                                        <td className="p-4 font-mono text-blue-400">{student.rollNumber}</td>
                                        <td className="p-4 text-slate-300">{student.department}</td>
                                        <td className="p-4">
                                            <div className="flex gap-2">
                                                <button onClick={() => openEdit(student)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold">Edit</button>
                                                <button onClick={() => deleteStudent(student._id)} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 font-bold">Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && filteredStudents.length === 0 && (
                    <div className="p-10 text-center text-slate-400">No students found.</div>
                )}
            </div>

            {editingStudent && (
                <div className="fixed inset-0 z-50 bg-black/70 p-4 flex items-center justify-center">
                    <form onSubmit={updateStudent} className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl">
                        <h2 className="text-2xl font-black mb-6">Edit Student</h2>
                        <div className="space-y-4">
                            {['name', 'email', 'rollNumber', 'department'].map((field) => (
                                <input
                                    key={field}
                                    type={field === 'email' ? 'email' : 'text'}
                                    value={formData[field]}
                                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                                    placeholder={field}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            ))}
                            <div className="flex gap-3 pt-2">
                                <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 py-3 rounded-xl font-bold">Save</button>
                                <button type="button" onClick={() => setEditingStudent(null)} className="flex-1 bg-slate-700 hover:bg-slate-600 py-3 rounded-xl font-bold">Cancel</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default ManageStudents;
