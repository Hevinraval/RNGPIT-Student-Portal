import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Students() {

    const [students, setStudents] = useState([]);

    const [filteredStudents, setFilteredStudents] = useState([]);

    const [search, setSearch] = useState('');

    const [loading, setLoading] = useState(true);

    const token = localStorage.getItem('token');

    // FETCH STUDENTS
    const syncDatabaseGrid = async () => {

        try {

            const res = await axios.get(

                `${import.meta.env.VITE_API_URL}/students/all`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (res.data.success) {

                setStudents(res.data.students);

                setFilteredStudents(res.data.students);
            }

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {

        syncDatabaseGrid();

    }, []);

    // SEARCH FILTER
    useEffect(() => {

        const filtered = students.filter((std) =>

            std.name.toLowerCase().includes(search.toLowerCase()) ||

            std.email.toLowerCase().includes(search.toLowerCase()) ||

            std.rollNumber.toLowerCase().includes(search.toLowerCase()) ||

            std.department.toLowerCase().includes(search.toLowerCase())
        );

        setFilteredStudents(filtered);

    }, [search, students]);

    // DELETE STUDENT
    const processDelete = async (id) => {

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this student?'
        );

        if (!confirmDelete) return;

        try {

            const res = await axios.delete(

                `${import.meta.env.VITE_API_URL}/students/delete/${id}`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (res.data.success) {

                syncDatabaseGrid();
            }

        } catch (err) {

            console.log(err);

            alert('Delete failed');
        }
    };

    // EXPORT EXCEL
    const runExcelBlobDownload = async () => {

        try {

            const res = await axios.get(

                `${import.meta.env.VITE_API_URL}/students/export-excel`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },

                    responseType: 'blob'
                }
            );

            const url =
                window.URL.createObjectURL(
                    new Blob([res.data])
                );

            const a = document.createElement('a');

            a.href = url;

            a.setAttribute(
                'download',
                'students.xlsx'
            );

            document.body.appendChild(a);

            a.click();

            a.remove();

        } catch (err) {

            console.log(err);

            alert('Excel export failed');
        }
    };

    return (

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            {/* HEADER */}
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

                <div>

                    <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                        Student Management
                    </h1>

                    <p className="text-sm text-slate-400 mt-1">
                        Manage all registered students
                    </p>

                </div>

                <div className="flex flex-col sm:flex-row gap-3">

                    {/* SEARCH */}
                    <input
                        type="text"
                        placeholder="Search students..."
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        className="px-4 py-3 rounded-xl border dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    {/* EXPORT BUTTON */}
                    <button
                        onClick={runExcelBlobDownload}
                        className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition"
                    >
                        Export Excel
                    </button>

                </div>

            </div>

            {/* LOADING */}
            {
                loading ? (

                    <div className="text-center py-20 text-slate-400 font-bold">
                        Loading Students...
                    </div>

                ) : filteredStudents.length === 0 ? (

                    <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-16 text-center text-slate-400 font-semibold">
                        No students found
                    </div>

                ) : (

                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border dark:border-slate-800 overflow-hidden">

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="bg-slate-100 dark:bg-slate-950 text-left text-xs uppercase tracking-wider text-slate-500">

                                        <th className="p-4">
                                            Image
                                        </th>

                                        <th className="p-4">
                                            Name
                                        </th>

                                        <th className="p-4">
                                            Email
                                        </th>

                                        <th className="p-4">
                                            Roll No
                                        </th>

                                        <th className="p-4">
                                            Department
                                        </th>

                                        <th className="p-4 text-center">
                                            Action
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {
                                        filteredStudents.map((std) => (

                                            <tr
                                                key={std._id}
                                                className="border-t dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                                            >

                                                <td className="p-4">

                                                    <img
                                                        src={
                                                            std.image ||

                                                            `https://api.dicebear.com/7.x/initials/svg?seed=${std.name}`
                                                        }

                                                        alt="Student"

                                                        className="w-12 h-12 rounded-full object-cover"
                                                    />

                                                </td>

                                                <td className="p-4 font-bold text-slate-900 dark:text-white">
                                                    {std.name}
                                                </td>

                                                <td className="p-4 text-slate-600 dark:text-slate-300">
                                                    {std.email}
                                                </td>

                                                <td className="p-4 font-mono text-blue-600 dark:text-blue-400">
                                                    {std.rollNumber}
                                                </td>

                                                <td className="p-4">

                                                    <span className="px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold">
                                                        {std.department}
                                                    </span>

                                                </td>

                                                <td className="p-4 text-center">

                                                    <button
                                                        onClick={() =>
                                                            processDelete(std._id)
                                                        }

                                                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold transition"
                                                    >
                                                        Delete
                                                    </button>

                                                </td>

                                            </tr>
                                        ))
                                    }

                                </tbody>

                            </table>

                        </div>

                    </div>
                )
            }

        </div>
    );
}

export default Students;