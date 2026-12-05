const Student = require('../models/Student');

exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, students });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getStudentAnalytics = async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        const departmentStats = await Student.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $project: { _id: 0, name: { $ifNull: ['$_id', 'Unassigned'] }, value: '$count' } }
        ]);

        res.status(200).json({
            success: true,
            totalStudents,
            departmentCount: departmentStats.length,
            pieData: departmentStats
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getStudentDashboard = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const user = await Student.findById(userId).select('-password');
        res.status(200).json({ success: true, user: user || req.user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id).select('-password');
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.status(200).json({ success: true, student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createStudent = async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json({ success: true, student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const { name, email, rollNumber, department } = req.body;
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            { name, email, rollNumber, department },
            { new: true, runValidators: true }
        ).select('-password');
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.status(200).json({ success: true, student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.status(200).json({ success: true, message: 'Student deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};