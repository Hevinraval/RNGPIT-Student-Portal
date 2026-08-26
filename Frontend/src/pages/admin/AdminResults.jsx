import React, { useEffect, useState } from 'react';
import API from '../../utils/axios';

function AdminResults() {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadResults = async () => {
        try {
            const response = await API.get('/results/all');
            setResults(response.data.results || []);
        } catch (err) {
            console.error(err);
            setError('Failed to load results.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadResults(); }, []);

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                <div>
                    <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">Academics</p>
                    <h1 className="text-4xl font-black mt-2">Academic Results</h1>
                    <p className="text-slate-400 mt-2">Read-only overview of published results.</p>
                </div>
                <a href="/admin/manage-results" className="hidden">Manage</a>
            </div>

            {loading && <div className="text-slate-400">Loading results...</div>}
            {error && <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-2xl p-4">{error}</div>}

            {!loading && !error && (
                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-950 text-slate-400 text-xs uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Student</th>
                                    <th className="p-4">Semester</th>
                                    <th className="p-4">SGPA</th>
                                    <th className="p-4">CGPA</th>
                                    <th className="p-4">Subjects</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((result) => (
                                    <tr key={result._id} className="border-t border-slate-800 align-top">
                                        <td className="p-4 font-bold">{result.student?.name || 'Unknown Student'}</td>
                                        <td className="p-4">Semester {result.semester}</td>
                                        <td className="p-4 text-emerald-400 font-bold">{result.sgpa}</td>
                                        <td className="p-4 text-blue-400 font-bold">{result.cgpa}</td>
                                        <td className="p-4">
                                            <div className="space-y-1">
                                                {(result.subjects || []).map((subject, index) => (
                                                    <div key={index} className="text-slate-300">
                                                        {subject.name}: {subject.marks}
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {results.length === 0 && <div className="p-10 text-center text-slate-400">No results available.</div>}
                </div>
            )}
        </div>
    );
}

export default AdminResults;
