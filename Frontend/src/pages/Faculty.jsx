import React, { useEffect, useState } from 'react';
import API from '../utils/axios';
function Faculty() {

    const [faculty, setFaculty] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchFaculty();
    }, []);

    const fetchFaculty = async () => {

        try {

            const token = localStorage.getItem('token');

            const response = await API.get(
                '/faculties/all',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setFaculty(response.data.faculty || []);

        } catch (error) {

            console.log(error);
            setError('Failed to load faculty');

        } finally {

            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="text-white p-10">
                Loading Faculty...
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-white p-10">
                {error}
            </div>
        );
    }

    return (

        <div className="min-h-screen text-white p-6">

            <h1 className="text-4xl font-black mb-8">
                Faculty Management
            </h1>

            {error && (
                <div className="text-red-500 mb-6">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                {faculty.length > 0 ? (

                    faculty.map((item) => (

                        <div
                            key={item._id}
                            className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                        >

                            <div className="flex items-center gap-4">

                                <img
                                    src={
                                        item.image ||
                                        `https://api.dicebear.com/7.x/initials/svg?seed=${item.name}`
                                    }
                                    alt=""
                                    className="w-16 h-16 rounded-full"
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

                            <div className="mt-6 space-y-2 text-sm">

                                <p>📧 {item.email}</p>

                                <p>🏢 {item.department}</p>

                            </div>

                        </div>
                    ))

                ) : (

                    <h2>No Faculty Found</h2>
                )}

            </div>

        </div>
    );
}

export default Faculty;