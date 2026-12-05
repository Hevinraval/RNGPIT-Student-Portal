const Subject = require('../models/Subject');

// GET /subjects/all
const getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find().sort({ semester: 1, code: 1 });
        res.status(200).json({ success: true, subjects });
    } catch (error) {
        console.error('Error fetching subjects:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve subjects.' });
    }
};

// GET /subjects/:id
const getSubjectById = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.status(404).json({ success: false, message: 'Subject not found.' });
        }
        res.status(200).json({ success: true, subject });
    } catch (error) {
        console.error('Error fetching subject:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve subject.' });
    }
};

// POST /subjects/add
const createSubject = async (req, res) => {
    try {
        const subject = await Subject.create(req.body);
        res.status(201).json({ success: true, message: 'Subject added successfully.', subject });
    } catch (error) {
        console.error('Error creating subject:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to add subject.' });
    }
};

// PUT /subjects/update/:id
const updateSubject = async (req, res) => {
    try {
        const updated = await Subject.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updated) {
            return res.status(404).json({ success: false, message: 'Subject not found.' });
        }
        res.status(200).json({ success: true, message: 'Subject updated.', subject: updated });
    } catch (error) {
        console.error('Error updating subject:', error);
        res.status(500).json({ success: false, message: 'Failed to update subject.' });
    }
};

// DELETE /subjects/delete/:id
const deleteSubject = async (req, res) => {
    try {
        const deleted = await Subject.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Subject not found.' });
        }
        res.status(200).json({ success: true, message: 'Subject deleted.' });
    } catch (error) {
        console.error('Error deleting subject:', error);
        res.status(500).json({ success: false, message: 'Failed to delete subject.' });
    }
};

module.exports = {
    getAllSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject
};