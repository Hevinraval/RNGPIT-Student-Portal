import React, { useEffect, useState } from 'react';
import API from '../../utils/axios';

function ManageResults() {

    const [results, setResults] = useState([]);
    const [students, setStudents] = useState([]);

    const [editingId, setEditingId] = useState(null);

    const [editData, setEditData] = useState({
        semester: '',
        sgpa: '',
        cgpa: ''
    });

    const [formData, setFormData] = useState({
        student: '',
        semester: '',
        sgpa: '',
        cgpa: '',
        subjectName: '',
        marks: ''
    });

    useEffect(() => {

        fetchResults();
        fetchStudents();

    }, []);

    const fetchResults = async () => {

        try {

            const response = await API.get(
                `/results/all`
            );

            setResults(response.data.results);

        } catch (error) {

            console.log(error);
        }
    };

    const fetchStudents = async () => {

        try {

            const response = await API.get(
                `/students/all`
            );

            setStudents(response.data.students);

        } catch (error) {

            console.log(error);
        }
    };

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const addResult = async (e) => {

        e.preventDefault();

        try {

            await API.post(
                `/results/add`,
                {
                    student: formData.student,
                    semester: Number(formData.semester),
                    sgpa: Number(formData.sgpa),
                    cgpa: Number(formData.cgpa),
                    subjects: [
                        {
                            name: formData.subjectName,
                            marks: Number(formData.marks)
                        }
                    ]
                }
            );

            alert('Result Added Successfully');

            setFormData({
                student: '',
                semester: '',
                sgpa: '',
                cgpa: '',
                subjectName: '',
                marks: ''
            });

            fetchResults();

        } catch (error) {

            console.log(error);
            alert('Failed To Add Result');
        }
    };

    const deleteResult = async (id) => {

        try {

            await API.delete(
                `/results/delete/${id}`
            );

            alert('Result Deleted');

            fetchResults();

        } catch (error) {

            console.log(error);
        }
    };

    const startEdit = (result) => {

        setEditingId(result._id);

        setEditData({
            semester: result.semester,
            sgpa: result.sgpa,
            cgpa: result.cgpa
        });
    };

    const updateResult = async () => {

        try {

            await API.put(
                `/results/update/${editingId}`,
                editData
            );

            alert('Result Updated');

            setEditingId(null);

            fetchResults();

        } catch (error) {

            console.log(error);

            alert('Update Failed');
        }
    };

    return (

        <div className="min-h-screen bg-slate-950 text-white p-8">

            <h1 className="text-4xl font-black mb-8">
                Manage Results
            </h1>

            {editingId && (

                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 mb-8">

                    <h2 className="text-2xl font-bold mb-4">
                        Edit Result
                    </h2>

                    <div className="grid md:grid-cols-3 gap-4">

                        <input
                            value={editData.semester}
                            onChange={(e) =>
                                setEditData({
                                    ...editData,
                                    semester: e.target.value
                                })
                            }
                            className="bg-slate-800 p-3 rounded-xl"
                        />

                        <input
                            value={editData.sgpa}
                            onChange={(e) =>
                                setEditData({
                                    ...editData,
                                    sgpa: e.target.value
                                })
                            }
                            className="bg-slate-800 p-3 rounded-xl"
                        />

                        <input
                            value={editData.cgpa}
                            onChange={(e) =>
                                setEditData({
                                    ...editData,
                                    cgpa: e.target.value
                                })
                            }
                            className="bg-slate-800 p-3 rounded-xl"
                        />

                    </div>

                    <button
                        onClick={updateResult}
                        className="mt-4 bg-green-600 px-6 py-3 rounded-xl"
                    >
                        Save Changes
                    </button>

                </div>
            )}

            <form
                onSubmit={addResult}
                className="bg-slate-900 p-6 rounded-3xl border border-slate-800 mb-10"
            >

                <h2 className="text-2xl font-bold mb-6">
                    Add New Result
                </h2>

                <div className="grid md:grid-cols-2 gap-4">

                    <select
                        name="student"
                        value={formData.student}
                        onChange={handleChange}
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    >
                        <option value="">
                            Select Student
                        </option>

                        {students.map((student) => (

                            <option
                                key={student._id}
                                value={student._id}
                            >
                                {student.name} ({student.rollNumber})
                            </option>

                        ))}

                    </select>

                    <input
                        type="number"
                        name="semester"
                        value={formData.semester}
                        onChange={handleChange}
                        placeholder="Semester"
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="number"
                        step="0.01"
                        name="sgpa"
                        value={formData.sgpa}
                        onChange={handleChange}
                        placeholder="SGPA"
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="number"
                        step="0.01"
                        name="cgpa"
                        value={formData.cgpa}
                        onChange={handleChange}
                        placeholder="CGPA"
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="text"
                        name="subjectName"
                        value={formData.subjectName}
                        onChange={handleChange}
                        placeholder="Subject Name"
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                    <input
                        type="number"
                        name="marks"
                        value={formData.marks}
                        onChange={handleChange}
                        placeholder="Marks"
                        className="bg-slate-800 p-3 rounded-xl"
                        required
                    />

                </div>

                <button
                    type="submit"
                    className="mt-6 bg-blue-600 px-6 py-3 rounded-xl font-bold"
                >
                    Add Result
                </button>

            </form>

            <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden">

                <table className="w-full">

                    <thead className="bg-slate-800">

                        <tr>
                            <th className="p-4">Student</th>
                            <th className="p-4">Semester</th>
                            <th className="p-4">SGPA</th>
                            <th className="p-4">CGPA</th>
                            <th className="p-4">Subjects</th>
                            <th className="p-4">Actions</th>
                        </tr>

                    </thead>

                    <tbody>

                        {results.map((item) => (

                            <tr
                                key={item._id}
                                className="border-t border-slate-800"
                            >

                                <td className="p-4">
                                    {item.student?.name || 'Student'}
                                </td>

                                <td className="p-4">
                                    {item.semester}
                                </td>

                                <td className="p-4">
                                    {item.sgpa}
                                </td>

                                <td className="p-4">
                                    {item.cgpa}
                                </td>

                                <td className="p-4">

                                    {item.subjects?.map((sub, index) => (

                                        <div key={index}>
                                            {sub.name} - {sub.marks}
                                        </div>

                                    ))}

                                </td>

                                <td className="p-4 flex gap-2">

                                    <button
                                        onClick={() => startEdit(item)}
                                        className="bg-yellow-500 px-4 py-2 rounded-xl"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            deleteResult(item._id)
                                        }
                                        className="bg-red-600 px-4 py-2 rounded-xl"
                                    >
                                        Delete
                                    </button>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>
    );
}

export default ManageResults;