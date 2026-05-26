import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {
    const [formInput, setFormInput] = useState({ name: '', email: '', password: '', rollNumber: '', department: '' });
    const [avatarFile, setAvatarFile] = useState(null);
    const [faultMsg, setFaultMsg] = useState('');
    const navigate = useNavigate();

    const handleFormSubmission = async (e) => {
        e.preventDefault();
        setFaultMsg('');
        const binaryContainer = new FormData();
        Object.keys(formInput).forEach(key => binaryContainer.append(key, formInput[key]));
        if (avatarFile) binaryContainer.append('image', avatarFile);

        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/students/register`, binaryContainer);
            if (response.data.success) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.student));
                navigate('/dashboard');
            }
        } catch (err) {
            setFaultMsg(err.response?.data?.message || 'Profile document registration failed.');
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 py-10 bg-slate-50 dark:bg-slate-950">
            <div className="w-full max-w-md p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 shadow-2xl">
                <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Create Data Node</h2>
                <p className="text-xs font-bold text-slate-400 mb-5 uppercase tracking-wider">Registrar Entry Indexing</p>

                {faultMsg && <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 font-bold text-xs mb-4">{faultMsg}</div>}

                <form onSubmit={handleFormSubmission} className="flex flex-col gap-3.5">
                    <input type="text" placeholder="Full Designation Name" className="w-full p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormInput({...formInput, name: e.target.value})} required />
                    <input type="email" placeholder="Official Email Identity" className="w-full p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormInput({...formInput, email: e.target.value})} required />
                    <input type="password" placeholder="Access Password Key" className="w-full p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormInput({...formInput, password: e.target.value})} required />
                    <input type="text" placeholder="Unique Index Roll ID" className="w-full p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormInput({...formInput, rollNumber: e.target.value})} required />
                    <input type="text" placeholder="Engineering Branch (e.g., IT, Computer, Civil)" className="w-full p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border dark:border-slate-800 font-semibold text-sm outline-none focus:ring-2 focus:ring-blue-500" onChange={e => setFormInput({...formInput, department: e.target.value})} required />
                    
                    <div className="flex flex-col gap-1 mt-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Profile Avatar Image</label>
                        <input type="file" onChange={e => setAvatarFile(e.target.files[0])} className="text-xs font-semibold text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-black file:bg-blue-500/10 file:text-blue-600 hover:file:bg-blue-500/20 cursor-pointer" accept="image/*" />
                    </div>

                    <button type="submit" className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-lg mt-2 transition-transform active:scale-95">
                        Build Data Document
                    </button>
                </form>
                <div className="text-center text-xs text-slate-400 font-bold mt-5 uppercase tracking-wider">
                    Already registered? <Link to="/login" className="text-blue-500 hover:underline">Access Terminal</Link>
                </div>
            </div>
        </div>
    );
}
export default Register;