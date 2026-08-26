import React, { useEffect, useState } from 'react';
import API from '../utils/axios';

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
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

function Analytics() {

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

            const token = localStorage.getItem('token');

            const response = await API.get(

                `/students/analytics-data`,

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setAnalytics({

                totalStudents:
                    response.data.totalStudents || 0,

                departmentCount:
                    response.data.departmentCount || 0,

                pieData:
                    response.data.pieData || []
            });

        } catch (error) {

            console.log(error);

            setAnalytics({

                totalStudents: 0,
                departmentCount: 0,
                pieData: []
            });

        } finally {

            setLoading(false);
        }
    };

    // LOADING

    if (loading) {

        return (

            <div className="min-h-screen flex items-center justify-center bg-slate-950">

                <div className="text-center">

                    <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

                    <h1 className="text-white text-2xl font-black">
                        Loading Analytics...
                    </h1>

                </div>

            </div>
        );
    }

    return (

        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-8">

            {/* HEADER */}

            <div className="mb-10">

                <h1 className="text-4xl font-black mb-2">
                    Analytics Dashboard
                </h1>

                <p className="text-slate-400">
                    Student management insights & statistics
                </p>

            </div>

            {/* TOP CARDS */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">

                {/* TOTAL STUDENTS */}

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">

                    <p className="text-slate-400 font-semibold mb-2">
                        Total Students
                    </p>

                    <h2 className="text-5xl font-black text-blue-500">
                        {analytics.totalStudents}
                    </h2>

                </div>

                {/* TOTAL DEPARTMENTS */}

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">

                    <p className="text-slate-400 font-semibold mb-2">
                        Total Departments
                    </p>

                    <h2 className="text-5xl font-black text-green-500">
                        {analytics.departmentCount}
                    </h2>

                </div>

            </div>

            {/* CHARTS */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

                {/* PIE CHART */}

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">

                    <h2 className="text-2xl font-black mb-6">
                        Department Distribution
                    </h2>

                    <div className="h-[400px]">

                        <ResponsiveContainer width="100%" height="100%">

                            <PieChart>

                                <Pie
                                    data={analytics.pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={130}
                                    innerRadius={70}
                                    paddingAngle={4}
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

                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">

                    <h2 className="text-2xl font-black mb-6">
                        Department Strength
                    </h2>

                    <div className="h-[400px]">

                        <ResponsiveContainer width="100%" height="100%">

                            <BarChart
                                data={analytics.pieData}
                            >

                                <CartesianGrid strokeDasharray="3 3" />

                                <XAxis dataKey="name" />

                                <YAxis />

                                <Tooltip />

                                <Legend />

                                <Bar
                                    dataKey="value"
                                    radius={[10, 10, 0, 0]}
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

export default Analytics;