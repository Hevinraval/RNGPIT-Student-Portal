import React, {
    useEffect,
    useState
} from 'react';

import API from '../../utils/axios';

function AttendanceAnalytics() {

    const [data, setData] =
        useState(null);

    useEffect(() => {

        fetchAnalytics();

    }, []);

    const fetchAnalytics = async () => {

        try {

            const response =
                await API.get(

                    `/attendance/analytics`
                );

            setData(response.data);

        } catch (error) {

            console.log(error);
        }
    };

    if (!data) {

        return (

            <div className="text-white p-10">
                Loading...
            </div>
        );
    }

    return (

        <div className="min-h-screen text-white">

            <h1 className="text-4xl font-black mb-10">
                Attendance Analytics
            </h1>

            <div className="grid md:grid-cols-4 gap-6">

                <div className="bg-slate-900 p-6 rounded-3xl">

                    <h2 className="text-slate-400">
                        Total Students
                    </h2>

                    <p className="text-4xl font-black mt-3">
                        {data.totalStudents}
                    </p>

                </div>

                <div className="bg-green-900 p-6 rounded-3xl">

                    <h2>
                        Present
                    </h2>

                    <p className="text-4xl font-black mt-3">
                        {data.present}
                    </p>

                </div>

                <div className="bg-red-900 p-6 rounded-3xl">

                    <h2>
                        Absent
                    </h2>

                    <p className="text-4xl font-black mt-3">
                        {data.absent}
                    </p>

                </div>

                <div className="bg-blue-900 p-6 rounded-3xl">

                    <h2>
                        Attendance %
                    </h2>

                    <p className="text-4xl font-black mt-3">
                        {data.percentage}%
                    </p>

                </div>

            </div>

        </div>
    );
}

export default AttendanceAnalytics;