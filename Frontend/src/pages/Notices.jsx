import React, { useEffect, useState } from 'react';
import API from '../utils/axios';

function Notices() {

    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {

        try {

            const token = localStorage.getItem('token');

            const response = await API.get(
                `/notices/all`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setNotices(response.data.notices || []);

        } catch (error) {

            console.log(error);

        } finally {

            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-white p-10">Loading Notices...</div>;
    }

    return (

        <div className="min-h-screen text-white p-6">

            <div className="mb-10">

                <h1 className="text-4xl font-black">
                    Notices & Announcements
                </h1>

            </div>

            <div className="space-y-6">

                {notices.length > 0 ? (

                    notices.map((notice) => (

                        <div
                            key={notice._id}
                            className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                        >

                            <div className="flex items-center justify-between mb-4">

                                <h2 className="text-2xl font-black">
                                    {notice.title}
                                </h2>

                                <span className="px-4 py-1 rounded-full bg-blue-600 text-xs font-bold">
                                    {notice.category}
                                </span>

                            </div>

                            <p className="text-slate-300">
                                {notice.description}
                            </p>

                        </div>
                    ))

                ) : (

                    <h2>No Notices Found</h2>
                )}

            </div>

        </div>
    );
}

export default Notices;