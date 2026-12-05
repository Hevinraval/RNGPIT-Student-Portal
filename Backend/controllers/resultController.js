const Result = require('../models/Result');

exports.getAllResults = async (req, res) => {
    try {
        const results = await Result.find()
            .populate('student', 'name rollNumber email department')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getResultsByStudent = async (req, res) => {
    try {
        const results = await Result.find({ student: req.params.studentId })
            .populate('student', 'name rollNumber department')
            .sort({ semester: 1 });
        res.status(200).json({ success: true, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.addResult = async (req, res) => {
    try {
        const result = await Result.create(req.body);
        res.status(201).json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateResult = async (req, res) => {
    try {
        const result = await Result.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!result) return res.status(404).json({ success: false, message: 'Result not found' });
        res.status(200).json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteResult = async (req, res) => {
    try {
        const result = await Result.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ success: false, message: 'Result not found' });
        res.status(200).json({ success: true, message: 'Result deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};