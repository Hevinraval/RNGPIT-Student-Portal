import React, { useEffect, useState } from 'react';
import { ShieldCheck, Mail, Building2, UserCircle } from 'lucide-react';
import API from '../../utils/axios';

function AdminProfile() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const response = await API.get('/students/dashboard');
                setUser(response.data.user);
            } catch (error) {
                console.error(error);
                try {
                    const raw = localStorage.getItem('user');
                    setUser(raw ? JSON.parse(raw) : null);
                } catch {
                    setUser(null);
                }
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <div className="text-slate-400">Loading profile...</div>;

    return (
        <div className="max-w-3xl">
            <p className="text-blue-400 font-bold uppercase tracking-widest text-sm">Administration</p>
            <h1 className="text-4xl font-black mt-2 mb-8">Admin Profile</h1>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
                <div className="flex items-center gap-5 mb-8">
                    {user?.image ? (
                        <img src={user.image} alt={user.name} className="w-20 h-20 rounded-2xl object-cover" />
                    ) : (
                        <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center">
                            <UserCircle size={42} />
                        </div>
                    )}
                    <div>
                        <h2 className="text-3xl font-black">{user?.name || 'Administrator'}</h2>
                        <p className="text-emerald-400 font-bold mt-1 flex items-center gap-2"><ShieldCheck size={17} /> Administrator</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-slate-950 rounded-2xl p-4">
                        <p className="text-slate-500 text-sm">Email</p>
                        <p className="font-bold mt-1 flex items-center gap-2"><Mail size={16} /> {user?.email || '-'}</p>
                    </div>
                    <div className="bg-slate-950 rounded-2xl p-4">
                        <p className="text-slate-500 text-sm">Department</p>
                        <p className="font-bold mt-1 flex items-center gap-2"><Building2 size={16} /> {user?.department || '-'}</p>
                    </div>
                    <div className="bg-slate-950 rounded-2xl p-4">
                        <p className="text-slate-500 text-sm">Role</p>
                        <p className="font-bold mt-1">{user?.role || 'admin'}</p>
                    </div>
                    <div className="bg-slate-950 rounded-2xl p-4">
                        <p className="text-slate-500 text-sm">Roll Number</p>
                        <p className="font-bold mt-1">{user?.rollNumber || '-'}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminProfile;
