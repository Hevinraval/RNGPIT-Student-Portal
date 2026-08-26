import React,
{
    useEffect,
    useState
}
from 'react';

import API from '../utils/axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function Results() {

    const [results, setResults] =
        useState([]);

    const user =
        JSON.parse(
            localStorage.getItem('user')
        );

    useEffect(() => {

        fetchResults();

    }, []);

    const fetchResults = async () => {

        try {

            const response =
                await API.get(

                    `/results/student/${user._id}`
                );

            setResults(
                response.data.results
            );

        } catch (error) {

            console.log(error);
        }
    };

    const downloadPDF = (result) => {

    const doc = new jsPDF();

    doc.setFontSize(20);

    doc.text('RNGPIT ERP Result Report', 20, 20);

    doc.setFontSize(12);

    doc.text(`Student: ${user.name}`, 20, 40);

    doc.text(`Roll No: ${user.rollNumber}`, 20, 50);

    doc.text(`Semester: ${result.semester}`, 20, 60);

    doc.text(`SGPA: ${result.sgpa}`, 20, 70);

    doc.text(`CGPA: ${result.cgpa}`, 20, 80);

    autoTable(doc, {

        startY: 95,

        head: [['Subject', 'Marks']],

        body: result.subjects.map(sub => [

            sub.name,

            sub.marks

        ])
    });

    doc.save(`Semester-${result.semester}-Result.pdf`);
};

    return (

        <div className="min-h-screen text-white">

            <h1 className="text-4xl font-black mb-10">
                Academic Results
            </h1>

            <div className="space-y-8">

              {results.length === 0 && (

                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 text-center">

                     <h2 className="text-2xl font-bold text-yellow-400">
                        No Results Available
                      </h2>

                      <p className="text-slate-400 mt-3">
                         Result data has not been uploaded yet.
                      </p>

                   </div>

                )}

                {results.map((item) => (

                    <div
                        key={item._id}
                        className="bg-slate-900 border border-slate-800 rounded-3xl p-6"
                    >

                        <div className="flex justify-between items-center mb-6">

                            <h2 className="text-2xl font-black">
                                Semester {item.semester}
                            </h2>

                            <div className="flex gap-4">

                                <div className="bg-green-600 px-4 py-2 rounded-xl font-bold">
                                    SGPA: {item.sgpa}
                                </div>

                                <div className="bg-blue-600 px-4 py-2 rounded-xl font-bold">
                                    CGPA: {item.cgpa}
                                </div>

                                <button 
                                   onClick = {() => downloadPDF(item) }
                                   className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl font-bold"
                                >
                                    Download PDF
                                </button>

                            </div>

                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

                            {item.subjects.map((sub, index) => (

                                <div
                                    key={index}
                                    className="bg-slate-950 border border-slate-800 rounded-2xl p-4"
                                >

                                    <p className="font-bold">
                                        {sub.name}
                                    </p>

                                    <p className="text-slate-400">
                                        Marks: {sub.marks}
                                    </p>

                                </div>
                            ))}

                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default Results;