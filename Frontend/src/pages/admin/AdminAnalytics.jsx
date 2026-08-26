import React, { useEffect, useState } from 'react';

import API from '../../utils/axios';

import {
ResponsiveContainer,
PieChart,
Pie,
Cell,
Tooltip,
Legend,
BarChart,
Bar,
XAxis,
YAxis,
CartesianGrid
} from 'recharts';

const COLORS = [
'#2563eb',
'#10b981',
'#f59e0b',
'#8b5cf6',
'#ec4899',
'#06b6d4'
];

function AdminAnalytics() {


const [analytics, setAnalytics] = useState({

    totalStudents: 0,

    departmentCount: 0,

    pieData: []
});

const [loading, setLoading] = useState(true);

useEffect(() => {

    fetchAnalytics();

}, []);

const fetchAnalytics = async () => {

    try {

        const token =
            localStorage.getItem('token');

        const response =
            await API.get(

                `/students/analytics-data`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

        if (response.data.success) {

            setAnalytics({

                totalStudents:
                    response.data.totalStudents,

                departmentCount:
                    response.data.departmentCount,

                pieData:
                    response.data.pieData
            });
        }

    } catch (error) {

        console.log(error);

    } finally {

        setLoading(false);
    }
};

if (loading) {

    return (

        <div className="flex justify-center items-center min-h-screen">

            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>

        </div>
    );
}

return (

    <div className="min-h-screen text-white">

        <h1 className="text-4xl font-black mb-8">
            Admin Analytics Dashboard
        </h1>

        {/* CARDS */}

        <div className="grid md:grid-cols-2 gap-6 mb-10">

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">

                <h2 className="text-slate-400 mb-2">
                    Total Students
                </h2>

                <p className="text-5xl font-black text-blue-500">
                    {analytics.totalStudents}
                </p>

            </div>

            <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800">

                <h2 className="text-slate-400 mb-2">
                    Departments
                </h2>

                <p className="text-5xl font-black text-green-500">
                    {analytics.departmentCount}
                </p>

            </div>

        </div>

        {/* CHARTS */}

        <div className="grid lg:grid-cols-2 gap-8">

            {/* PIE CHART */}

            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800">

                <h2 className="text-2xl font-black mb-6">
                    Department Distribution
                </h2>

                <div className="h-96">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <PieChart>

                            <Pie
                                data={analytics.pieData}
                                dataKey="value"
                                nameKey="name"
                                outerRadius={130}
                            >

                                {
                                    analytics.pieData.map(
                                        (_, index) => (

                                            <Cell
                                                key={index}
                                                fill={
                                                    COLORS[
                                                        index %
                                                        COLORS.length
                                                    ]
                                                }
                                            />
                                        )
                                    )
                                }

                            </Pie>

                            <Tooltip />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                </div>

            </div>

            {/* BAR CHART */}

            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800">

                <h2 className="text-2xl font-black mb-6">
                    Department Strength
                </h2>

                <div className="h-96">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <BarChart
                            data={analytics.pieData}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                            />

                            <XAxis
                                dataKey="name"
                            />

                            <YAxis />

                            <Tooltip />

                            <Legend />

                            <Bar
                                dataKey="value"
                            >

                                {
                                    analytics.pieData.map(
                                        (_, index) => (

                                            <Cell
                                                key={index}
                                                fill={
                                                    COLORS[
                                                        index %
                                                        COLORS.length
                                                    ]
                                                }
                                            />
                                        )
                                    )
                                }

                            </Bar>

                        </BarChart>

                    </ResponsiveContainer>

                </div>

            </div>

        </div>

    </div>
);


}

export default AdminAnalytics;