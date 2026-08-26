import React, { useEffect, useState } from 'react';

import API from '../utils/axios';

function Profile() {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const fetchProfile = async () => {

            try {

                const token =
                    localStorage.getItem('token');

                const response =
                    await API.get(

                        `/students/dashboard`,

                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                if (response.data.success) {

                    setUser(
                      response.data.user ||
                      JSON.parse(localStorage.getItem('user'))
                    );
                }

            } catch (error) {

                console.log(error);

            } finally {

                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

    // ================= LOADING =================

    if (loading) {

        return (

            <div className="
                min-h-screen
                flex
                items-center
                justify-center
                bg-gradient-to-br
                from-slate-950
                via-slate-900
                to-blue-950
            ">

                <div className="text-center">

                    <div className="
                        w-16
                        h-16
                        border-4
                        border-blue-500
                        border-t-transparent
                        rounded-full
                        animate-spin
                        mx-auto
                        mb-6
                    "></div>

                    <h1 className="
                        text-2xl
                        font-black
                        text-white
                    ">
                        Loading Profile...
                    </h1>

                </div>

            </div>
        );
    }

    return (

        <div className="
            min-h-screen
            bg-gradient-to-br
            from-slate-950
            via-slate-900
            to-blue-950
            p-6
            flex
            items-center
            justify-center
        ">

            <div className="
                relative
                w-full
                max-w-md
                rounded-3xl
                overflow-hidden
                backdrop-blur-xl
                bg-white/10
                border
                border-white/20
                shadow-2xl
            ">

                {/* TOP GRADIENT */}
                <div className="
                    h-36
                    bg-gradient-to-r
                    from-blue-600
                    via-indigo-600
                    to-purple-600
                "></div>

                {/* PROFILE CONTENT */}
                <div className="
                    relative
                    px-8
                    pb-8
                    flex
                    flex-col
                    items-center
                ">

                    {/* PROFILE IMAGE */}
                    <img
                        src={
                            user?.image ||

                            `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
                        }

                        alt="Profile"

                        className="
                            w-32
                            h-32
                            rounded-full
                            object-cover
                            border-4
                            border-white
                            shadow-2xl
                            -mt-16
                            bg-white
                        "
                    />

                    {/* NAME */}
                    <h1 className="
                        text-3xl
                        font-black
                        text-white
                        mt-5
                        text-center
                    ">
                        {user?.name}
                    </h1>

                    {/* DEPARTMENT */}
                    <span className="
                        mt-3
                        px-5
                        py-2
                        rounded-full
                        bg-blue-500/20
                        text-blue-300
                        border
                        border-blue-400/30
                        text-sm
                        font-bold
                        uppercase
                        tracking-wider
                    ">
                        {user?.department}
                    </span>

                    {/* INFO SECTION */}
                    <div className="
                        w-full
                        mt-8
                        space-y-5
                    ">

                        {/* EMAIL */}
                        <div className="
                            p-4
                            rounded-2xl
                            bg-white/5
                            border
                            border-white/10
                        ">

                            <p className="
                                text-xs
                                uppercase
                                tracking-widest
                                text-gray-400
                                mb-2
                                font-bold
                            ">
                                Email
                            </p>

                            <h2 className="
                                text-white
                                font-semibold
                                break-all
                            ">
                                {user?.email}
                            </h2>

                        </div>

                        {/* ROLL NUMBER */}
                        <div className="
                            p-4
                            rounded-2xl
                            bg-white/5
                            border
                            border-white/10
                        ">

                            <p className="
                                text-xs
                                uppercase
                                tracking-widest
                                text-gray-400
                                mb-2
                                font-bold
                            ">
                                Roll Number
                            </p>

                            <h2 className="
                                text-white
                                font-semibold
                            ">
                                {user?.rollNumber}
                            </h2>

                        </div>

                        {/* ROLE */}
                        <div className="
                            p-4
                            rounded-2xl
                            bg-white/5
                            border
                            border-white/10
                        ">

                            <p className="
                                text-xs
                                uppercase
                                tracking-widest
                                text-gray-400
                                mb-2
                                font-bold
                            ">
                                Role
                            </p>

                            <h2 className="
                                text-green-400
                                font-black
                                uppercase
                                tracking-wider
                            ">
                                {user?.role}
                            </h2>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Profile;