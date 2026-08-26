import React, { useEffect, useState } from 'react';
import API from '../../utils/axios';

function ManageFaculty() {

    const [faculty, setFaculty] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        designation: '',
        department: '',
        image: ''
    });

    const [editingId, setEditingId] = useState(null);

    const token = localStorage.getItem('token');

    useEffect(() => {

        fetchFaculty();

    }, []);

    const fetchFaculty = async () => {

        try {

            const response = await API.get(
                `/faculties/all`
            );

            setFaculty(response.data.faculties || []);

        } catch (error) {

            console.log(error);
        }
    };

    const submitHandler = async (e) => {

        e.preventDefault();

        try {

            if (editingId) {

                await API.put(

                    `/faculties/update/${editingId}`,

                    formData,

                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

            } else {

                await API.post(

                    `/faculties/add`,

                    formData,

                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
            }

            setFormData({

                name: '',
                email: '',
                designation: '',
                department: '',
                image: ''
            });

            setEditingId(null);

            fetchFaculty();

        } catch (error) {

            console.log(error);
        }
    };

    const editFaculty = (item) => {

        setEditingId(item._id);

        setFormData({

            name: item.name,
            email: item.email,
            designation: item.designation,
            department: item.department,
            image: item.image || ''
        });
    };

    const deleteFaculty = async (id) => {

        const confirmDelete =
            window.confirm('Delete Faculty?');

        if (!confirmDelete) return;

        try {

            await API.delete(

                `/faculties/delete/${id}`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            fetchFaculty();

        } catch (error) {

            console.log(error);
        }
    };

    return (

        <div className="min-h-screen text-white">

            <h1 className="text-4xl font-black mb-8">
                Manage Faculty
            </h1>

            {/* FORM */}

            <form
                onSubmit={submitHandler}
                className="bg-slate-900 p-6 rounded-3xl mb-8"
            >

                <div className="grid md:grid-cols-2 gap-4">

                    <input
                        type="text"
                        placeholder="Faculty Name"
                        value={formData.name}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                name: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="email"
                        placeholder="Faculty Email"
                        value={formData.email}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                email: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Designation"
                        value={formData.designation}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                designation: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Department"
                        value={formData.department}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                department: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                </div>

                <input
                    type="text"
                    placeholder="Image URL"
                    value={formData.image}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            image: e.target.value
                        })
                    }
                    className="w-full bg-slate-800 p-3 rounded-xl mt-4"
                />

                <button
                    type="submit"
                    className="
                        mt-4
                        bg-blue-600
                        hover:bg-blue-700
                        px-6
                        py-3
                        rounded-xl
                        font-bold
                    "
                >
                    {
                        editingId
                            ? 'Update Faculty'
                            : 'Add Faculty'
                    }
                </button>

            </form>

            {/* FACULTY LIST */}

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">

                {faculty.map((item) => (

                    <div
                        key={item._id}
                        className="
                            bg-slate-900
                            border
                            border-slate-800
                            rounded-3xl
                            p-6
                        "
                    >

                        <div className="flex items-center gap-4">

                            <img
                                src={
                                    item.image ||

                                    `https://api.dicebear.com/7.x/initials/svg?seed=${item.name}`
                                }
                                alt=""
                                className="
                                    w-16
                                    h-16
                                    rounded-full
                                "
                            />

                            <div>

                                <h2 className="text-xl font-black">
                                    {item.name}
                                </h2>

                                <p className="text-slate-400">
                                    {item.designation}
                                </p>

                            </div>

                        </div>

                        <div className="mt-4 space-y-2">

                            <p>
                                📧 {item.email}
                            </p>

                            <p>
                                🏢 {item.department}
                            </p>

                        </div>

                        <div className="flex gap-3 mt-6">

                            <button
                                onClick={() =>
                                    editFaculty(item)
                                }
                                className="
                                    flex-1
                                    bg-blue-600
                                    py-2
                                    rounded-xl
                                "
                            >
                                Edit
                            </button>

                            <button
                                onClick={() =>
                                    deleteFaculty(item._id)
                                }
                                className="
                                    flex-1
                                    bg-red-600
                                    py-2
                                    rounded-xl
                                "
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default ManageFaculty;