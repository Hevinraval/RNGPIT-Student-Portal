import React,
{
    useEffect,
    useState
}
from 'react';

import API from '../utils/axios';

function Attendance() {

    const [attendance, setAttendance] =
        useState([]);

    const user =
        JSON.parse(
            localStorage.getItem('user')
        );

    useEffect(() => {

        fetchAttendance();

    }, []);

    const fetchAttendance = async () => {

        try {

            const response =
                await API.get(

                    `/attendance/student/${user?._id || user?.id}`
                );

            setAttendance(
                response.data.attendance
            );

        } catch (error) {

            console.log(error);
        }
    };

    return (

        <div className="min-h-screen text-white">

            <h1 className="text-4xl font-black mb-10">
                Attendance Report
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {attendance.map((item) => (

                    <div
                        key={item._id}
                        className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                    >

                        <h2 className="text-2xl font-black mb-4">
                            {item.subject}
                        </h2>

                        <p className="text-slate-400 mb-2">
                            Date:
                            {
                                new Date(
                                    item.date
                                ).toLocaleDateString()
                            }
                        </p>

                        <div
                            className={`inline-block px-4 py-2 rounded-xl font-bold ${
                                item.status === 'Present'
                                ? 'bg-green-600'
                                : 'bg-red-600'
                            }`}
                        >
                            {item.status}
                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default Attendance;