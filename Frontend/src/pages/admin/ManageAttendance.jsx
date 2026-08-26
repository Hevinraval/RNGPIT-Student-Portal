import React,
{
    useEffect,
    useState
}
from 'react';

import API from '../../utils/axios';

function ManageAttendance() {

    const [attendance, setAttendance] =
        useState([]);

    useEffect(() => {

        fetchAttendance();

    }, []);

    const fetchAttendance = async () => {

        try {

            const response =
                await API.get(

                    `/attendance/all`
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
                Attendance Management
            </h1>

            <div className="space-y-6">

                {attendance.map((item) => (

                    <div
                        key={item._id}
                        className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                    >

                        <div className="flex justify-between items-center">

                            <div>

                                <h2 className="text-2xl font-black">
                                    {item.student?.name}
                                </h2>

                                <p className="text-slate-400">
                                    {item.student?.rollNumber}
                                </p>

                            </div>

                            <div className="text-right">

                                <p className="text-blue-400 font-bold">
                                    {item.subject}
                                </p>

                                <p
                                    className={`font-bold ${
                                        item.status === 'Present'
                                        ? 'text-green-400'
                                        : 'text-red-400'
                                    }`}
                                >
                                    {item.status}
                                </p>

                            </div>

                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default ManageAttendance;