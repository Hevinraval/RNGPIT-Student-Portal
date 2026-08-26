import React, { useState } from 'react';
import API from '../utils/axios';
import { useNavigate, Link } from 'react-router-dom';

function Register() {

    const navigate = useNavigate();

    const [formInput, setFormInput] = useState({

        name: '',
        email: '',
        password: '',
        rollNumber: '',
        department: ''

    });

    const [avatarFile, setAvatarFile] = useState(null);

    const [faultMsg, setFaultMsg] = useState('');

    const [loading, setLoading] = useState(false);


    // ================= REGISTER =================

    const handleFormSubmission = async (e) => {

        e.preventDefault();

        setFaultMsg('');

        setLoading(true);

        try {

            // FORM DATA
            const formData = new FormData();

            formData.append('name', formInput.name);

            formData.append('email', formInput.email);

            formData.append('password', formInput.password);

            formData.append('rollNumber', formInput.rollNumber);

            formData.append('department', formInput.department);

            // IMAGE
            if (avatarFile) {

                formData.append('image', avatarFile);
            }

            // API CALL
            const response = await API.post(

                `/students/register`,

                formData,

                {
                    headers: {

                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            console.log(response.data);

            // SUCCESS
            if (response.status === 201) {

                localStorage.setItem(

                    'token',

                    response.data.token
                );

                localStorage.setItem(

                    'user',

                    JSON.stringify(response.data.student)
                );

                if (response.data.student?.role === 'admin') {
                navigate('/admin/dashboard', { replace: true });
            } else {
                navigate('/dashboard', { replace: true });
            }
            }

        } catch (error) {

            console.log(error);

            setFaultMsg(

                error.response?.data?.message ||

                'Registration Failed'
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-4">

            <div className="w-full max-w-md backdrop-blur-xl bg-white/10 border border-white/10 rounded-3xl shadow-2xl p-8">

                {/* TITLE */}

                <div className="text-center mb-8">

                    <h1 className="text-4xl font-black text-white tracking-tight">
                        Register
                    </h1>

                    <p className="text-slate-400 text-sm mt-2">
                        Create your RNGPIT ERP account
                    </p>

                </div>


                {/* ERROR */}

                {faultMsg && (

                    <div className="bg-red-500/20 border border-red-500/40 text-red-300 px-4 py-3 rounded-2xl mb-5 text-sm font-semibold">

                        {faultMsg}

                    </div>
                )}


                {/* FORM */}

                <form
                    onSubmit={handleFormSubmission}
                    className="space-y-5"
                >

                    {/* NAME */}

                    <input
                        type="text"
                        placeholder="Full Name"
                        required
                        value={formInput.name}
                        onChange={(e) =>
                            setFormInput({
                                ...formInput,
                                name: e.target.value
                            })
                        }
                        className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />


                    {/* EMAIL */}

                    <input
                        type="email"
                        placeholder="Email Address"
                        required
                        value={formInput.email}
                        onChange={(e) =>
                            setFormInput({
                                ...formInput,
                                email: e.target.value
                            })
                        }
                        className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />


                    {/* PASSWORD */}

                    <input
                        type="password"
                        placeholder="Password"
                        required
                        value={formInput.password}
                        onChange={(e) =>
                            setFormInput({
                                ...formInput,
                                password: e.target.value
                            })
                        }
                        className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />


                    {/* ROLL NUMBER */}

                    <input
                        type="text"
                        placeholder="Roll Number"
                        required
                        value={formInput.rollNumber}
                        onChange={(e) =>
                            setFormInput({
                                ...formInput,
                                rollNumber: e.target.value
                            })
                        }
                        className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />


                    {/* DEPARTMENT */}

                    <input
                        type="text"
                        placeholder="Department"
                        required
                        value={formInput.department}
                        onChange={(e) =>
                            setFormInput({
                                ...formInput,
                                department: e.target.value
                            })
                        }
                        className="w-full bg-white/10 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/40 transition-all"
                    />


                    {/* IMAGE */}

                    <div>

                        <label className="block text-slate-300 text-sm font-semibold mb-2">

                            Profile Image

                        </label>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setAvatarFile(e.target.files[0])
                            }
                            className="w-full text-slate-300"
                        />

                    </div>


                    {/* BUTTON */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 transition-all duration-300 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-500/30 active:scale-95"
                    >

                        {loading ? 'Registering...' : 'Register'}

                    </button>

                </form>


                {/* LOGIN */}

                <div className="text-center mt-6 text-slate-400 text-sm">

                    Already have an account?

                    <Link
                        to="/login"
                        className="text-blue-400 hover:text-blue-300 ml-2 font-semibold"
                    >
                        Login
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Register;