import React, { useEffect, useState } from 'react';
import axios from 'axios';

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

        const fetchAnalytics = async () => {

            try {

                const token =
                    localStorage.getItem('token');

                const response = await axios.get(

                    `${import.meta.env.VITE_API_URL}/students/analytics-data`,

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

        fetchAnalytics();

    }, []);

    if (loading) {

        return (

            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">

                <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />

            </div>
        );
    }

    return (

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8">

            {/* PAGE HEADER */}
            <div className="mb-8">

                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    Analytics Dashboard
                </h1>

                <p className="text-slate-400 mt-1 text-sm">
                    Student management insights & statistics
                </p>

            </div>

            {/* TOP CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                {/* TOTAL STUDENTS */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                    <p className="text-sm font-semibold text-slate-400 mb-2">
                        Total Students
                    </p>

                    <h2 className="text-4xl font-black text-blue-600 dark:text-blue-400">
                        {analytics.totalStudents}
                    </h2>

                </div>

                {/* TOTAL DEPARTMENTS */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                    <p className="text-sm font-semibold text-slate-400 mb-2">
                        Total Departments
                    </p>

                    <h2 className="text-4xl font-black text-green-600 dark:text-green-400">
                        {analytics.departmentCount}
                    </h2>

                </div>

            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* PIE CHART */}
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                        Department Distribution
                    </h3>

                    <div className="h-80">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <PieChart>

                                <Pie
                                    data={analytics.pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    innerRadius={55}
                                    paddingAngle={3}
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
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                        Department Strength
                    </h3>

                    <div className="h-80">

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
                                    radius={[8, 8, 0, 0]}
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