import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile() {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const fetchProfile = async () => {

            try {

                const token = localStorage.getItem('token');

                const response = await axios.get(

                    `${import.meta.env.VITE_API_URL}/students/dashboard`,

                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setUser(response.data.user);

            } catch (error) {

                console.log(error);

            } finally {

                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

    if (loading) {

        return (

            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">

                <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                    Loading Profile...
                </h1>

            </div>
        );
    }

    return (

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 flex items-center justify-center">

            <div className="max-w-md w-full p-6 md:p-8 rounded-3xl bg-white/50 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 shadow-2xl relative overflow-hidden">

                <div className="w-full h-24 bg-gradient-to-r from-blue-700 to-indigo-600 absolute top-0 left-0 z-0 opacity-90" />

                <div className="relative z-10 flex flex-col items-center pt-8">

                    <img
                        src={
                            user?.image ||
                            `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
                        }
                        alt="Profile"
                        className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-slate-900 bg-slate-100 shadow-lg mb-4"
                    />

                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                        {user?.name}
                    </h2>

                    <span className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-extrabold text-[10px] uppercase tracking-wider mt-2">
                        {user?.department}
                    </span>

                    <div className="w-full h-[1px] bg-slate-200 dark:bg-slate-800 my-6" />

                    <div className="w-full flex flex-col gap-4 text-sm font-semibold">

                        <div className="flex flex-col gap-1">

                            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                                Email
                            </span>

                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 text-slate-800 dark:text-slate-200">
                                {user?.email}
                            </div>

                        </div>

                        <div className="flex flex-col gap-1">

                            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                                Roll Number
                            </span>

                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 text-slate-800 dark:text-slate-200">
                                {user?.rollNumber}
                            </div>

                        </div>

                        <div className="flex flex-col gap-1">

                            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                                Role
                            </span>

                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 text-slate-800 dark:text-slate-200 uppercase">
                                {user?.role}
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Profile;