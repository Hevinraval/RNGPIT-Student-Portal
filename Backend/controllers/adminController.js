const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Notice = require('../models/Notice');
const Result = require('../models/Result');
const Attendance = require('../models/Attendance');

// ==========================================
// ANALYTICS & DASHBOARD
// ==========================================

const getStudentAnalytics = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();

        const departmentStats = await Student.aggregate([
            {
                $group: {
                    _id: '$department',
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    name: { $ifNull: ['$_id', 'Unassigned'] },
                    value: '$count'
                }
            }
        ]);

        res.status(200).json({
            success: true,
            totalStudents,
            departmentCount: departmentStats.length,
            pieData: departmentStats
        });
    } catch (error) {
        console.error('Error fetching student analytics:', error);
        res.status(500).json({ success: false, message: 'Server error while fetching analytics.' });
    }
};

const getAttendanceAnalytics = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        const totalRecords = await Attendance.countDocuments();
        const presentCount = await Attendance.countDocuments({ status: 'Present' });
        const absentCount = await Attendance.countDocuments({ status: 'Absent' });

        const percentage = totalRecords > 0
            ? Math.round((presentCount / totalRecords) * 100)
            : 0;

        res.status(200).json({
            success: true,
            totalStudents,
            present: presentCount,
            absent: absentCount,
            percentage
        });
    } catch (error) {
        console.error('Error fetching attendance analytics:', error);
        res.status(500).json({ success: false, message: 'Server error fetching attendance stats.' });
    }
};

// ==========================================
// STUDENT MANAGEMENT
// ==========================================

const getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, students });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve students.' });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { name, email, rollNumber, department } = req.body;
        const updatedStudent = await Student.findByIdAndUpdate(
            req.params.id,
            { name, email, rollNumber, department },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedStudent) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }

        res.status(200).json({ success: true, message: 'Student updated successfully.', student: updatedStudent });
    } catch (error) {
        console.error('Error updating student:', error);
        res.status(500).json({ success: false, message: 'Failed to update student.' });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }
        res.status(200).json({ success: true, message: 'Student deleted successfully.' });
    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ success: false, message: 'Failed to delete student.' });
    }
};

// ==========================================
// FACULTY MANAGEMENT
// ==========================================

const getAllFaculty = async (req, res) => {
    try {
        const faculties = await Faculty.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, faculties });
    } catch (error) {
        console.error('Error fetching faculty:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve faculty members.' });
    }
};

const addFaculty = async (req, res) => {
    try {
        const { name, email, designation, department, image } = req.body;
        const facultyExists = await Faculty.findOne({ email });

        if (facultyExists) {
            return res.status(400).json({ success: false, message: 'Faculty member already registered with this email.' });
        }

        const faculty = await Faculty.create({ name, email, designation, department, image });
        res.status(201).json({ success: true, message: 'Faculty added successfully.', faculty });
    } catch (error) {
        console.error('Error adding faculty:', error);
        res.status(500).json({ success: false, message: 'Failed to add faculty member.' });
    }
};

const updateFaculty = async (req, res) => {
    try {
        const updatedFaculty = await Faculty.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedFaculty) {
            return res.status(404).json({ success: false, message: 'Faculty member not found.' });
        }

        res.status(200).json({ success: true, message: 'Faculty member updated.', faculty: updatedFaculty });
    } catch (error) {
        console.error('Error updating faculty:', error);
        res.status(500).json({ success: false, message: 'Failed to update faculty member.' });
    }
};

const deleteFaculty = async (req, res) => {
    try {
        const faculty = await Faculty.findByIdAndDelete(req.params.id);
        if (!faculty) {
            return res.status(404).json({ success: false, message: 'Faculty member not found.' });
        }
        res.status(200).json({ success: true, message: 'Faculty member deleted.' });
    } catch (error) {
        console.error('Error deleting faculty:', error);
        res.status(500).json({ success: false, message: 'Failed to delete faculty member.' });
    }
};

// ==========================================
// NOTICES MANAGEMENT
// ==========================================

const getAllNotices = async (req, res) => {
    try {
        const notices = await Notice.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, notices });
    } catch (error) {
        console.error('Error fetching notices:', error);
        res.status(500).json({ success: false, message: 'Failed to load notices.' });
    }
};

const addNotice = async (req, res) => {
    try {
        const { title, description, category } = req.body;
        const notice = await Notice.create({ title, description, category });
        res.status(201).json({ success: true, message: 'Notice published.', notice });
    } catch (error) {
        console.error('Error creating notice:', error);
        res.status(500).json({ success: false, message: 'Failed to publish notice.' });
    }
};

const updateNotice = async (req, res) => {
    try {
        const updatedNotice = await Notice.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedNotice) {
            return res.status(404).json({ success: false, message: 'Notice not found.' });
        }

        res.status(200).json({ success: true, message: 'Notice updated.', notice: updatedNotice });
    } catch (error) {
        console.error('Error updating notice:', error);
        res.status(500).json({ success: false, message: 'Failed to update notice.' });
    }
};

const deleteNotice = async (req, res) => {
    try {
        const notice = await Notice.findByIdAndDelete(req.params.id);
        if (!notice) {
            return res.status(404).json({ success: false, message: 'Notice not found.' });
        }
        res.status(200).json({ success: true, message: 'Notice deleted.' });
    } catch (error) {
        console.error('Error deleting notice:', error);
        res.status(500).json({ success: false, message: 'Failed to delete notice.' });
    }
};

// ==========================================
// RESULTS MANAGEMENT
// ==========================================

const getAllResults = async (req, res) => {
    try {
        const results = await Result.find()
            .populate('student', 'name rollNumber email department')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, results });
    } catch (error) {
        console.error('Error fetching results:', error);
        res.status(500).json({ success: false, message: 'Failed to load results.' });
    }
};

const addResult = async (req, res) => {
    try {
        const { student, semester, sgpa, cgpa, subjects } = req.body;
        const result = await Result.create({ student, semester, sgpa, cgpa, subjects });
        res.status(201).json({ success: true, message: 'Result recorded successfully.', result });
    } catch (error) {
        console.error('Error adding result:', error);
        res.status(500).json({ success: false, message: 'Failed to add academic result.' });
    }
};

const updateResult = async (req, res) => {
    try {
        const updatedResult = await Result.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedResult) {
            return res.status(404).json({ success: false, message: 'Result record not found.' });
        }

        res.status(200).json({ success: true, message: 'Result updated successfully.', result: updatedResult });
    } catch (error) {
        console.error('Error updating result:', error);
        res.status(500).json({ success: false, message: 'Failed to update result record.' });
    }
};

const deleteResult = async (req, res) => {
    try {
        const result = await Result.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Result record not found.' });
        }
        res.status(200).json({ success: true, message: 'Result record deleted.' });
    } catch (error) {
        console.error('Error deleting result:', error);
        res.status(500).json({ success: false, message: 'Failed to delete result.' });
    }
};

// ==========================================
// ATTENDANCE MANAGEMENT
// ==========================================

const getAllAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find()
            .populate('student', 'name rollNumber department')
            .sort({ date: -1 });

        res.status(200).json({ success: true, attendance });
    } catch (error) {
        console.error('Error fetching attendance:', error);
        res.status(500).json({ success: false, message: 'Failed to load attendance list.' });
    }
};

module.exports = {
    getStudentAnalytics,
    getAttendanceAnalytics,
    getAllStudents,
    updateStudent,
    deleteStudent,
    getAllFaculty,
    addFaculty,
    updateFaculty,
    deleteFaculty,
    getAllNotices,
    addNotice,
    updateNotice,
    deleteNotice,
    getAllResults,
    addResult,
    updateResult,
    deleteResult,
    getAllAttendance
};