import React, { useEffect, useState } from 'react';
import API from '../../utils/axios';

function ManageNotices() {

    const [notices, setNotices] = useState([]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: ''
    });

    const [editingId, setEditingId] = useState(null);

    const token = localStorage.getItem('token');

    useEffect(() => {

        fetchNotices();

    }, []);

    const fetchNotices = async () => {

        try {

            const response = await API.get(

                `/notices/all`
            );

            setNotices(response.data.notices);

        } catch (error) {

            console.log(error);
        }
    };

    const submitHandler = async (e) => {

        e.preventDefault();

        try {

            if (editingId) {

                await API.put(

                    `/notices/update/${editingId}`,

                    formData,

                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

            } else {

                await API.post(

                    `/notices/add`,

                    formData,

                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );
            }

            setFormData({
                title: '',
                description: '',
                category: ''
            });

            setEditingId(null);

            fetchNotices();

        } catch (error) {

            console.log(error);
        }
    };

    const editNotice = (notice) => {

        setEditingId(notice._id);

        setFormData({

            title: notice.title,

            description: notice.description,

            category: notice.category
        });
    };

    const deleteNotice = async (id) => {

        const confirmDelete =
            window.confirm('Delete Notice ?');

        if (!confirmDelete) return;

        try {

            await API.delete(

                `/notices/delete/${id}`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            fetchNotices();

        } catch (error) {

            console.log(error);
        }
    };

    return (

        <div className="min-h-screen text-white">

            <h1 className="text-4xl font-black mb-8">
                Manage Notices
            </h1>

            <form
                onSubmit={submitHandler}
                className="bg-slate-900 p-6 rounded-3xl mb-8"
            >

                <div className="grid md:grid-cols-3 gap-4">

                    <input
                        type="text"
                        placeholder="Title"
                        value={formData.title}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                title: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Category"
                        value={formData.category}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                category: e.target.value
                            })
                        }
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <button
                        type="submit"
                        className="bg-blue-600 rounded-xl font-bold"
                    >
                        {
                            editingId
                                ? 'Update Notice'
                                : 'Add Notice'
                        }
                    </button>

                </div>

                <textarea
                    placeholder="Description"
                    value={formData.description}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            description: e.target.value
                        })
                    }
                    className="w-full bg-slate-800 p-3 rounded-xl mt-4"
                    rows="4"
                    required
                />

            </form>

            <div className="space-y-6">

                {notices.map((notice) => (

                    <div
                        key={notice._id}
                        className="bg-slate-900 p-6 rounded-3xl border border-slate-800"
                    >

                        <div className="flex justify-between items-center">

                            <div>

                                <h2 className="text-2xl font-black">
                                    {notice.title}
                                </h2>

                                <p className="text-slate-400">
                                    {notice.category}
                                </p>

                            </div>

                            <div className="flex gap-3">

                                <button
                                    onClick={() =>
                                        editNotice(notice)
                                    }
                                    className="bg-blue-600 px-4 py-2 rounded-xl"
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() =>
                                        deleteNotice(notice._id)
                                    }
                                    className="bg-red-600 px-4 py-2 rounded-xl"
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                        <p className="mt-4 text-slate-300">
                            {notice.description}
                        </p>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default ManageNotices;