const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');
const Subject = require('../models/Subject');

// GET /assignments/all
const getAllAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            assignments
        });
    } catch (error) {
        console.error('Error fetching assignments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve assignments.'
        });
    }
};

// GET /assignments/:id
const getAssignmentById = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found.'
            });
        }

        res.status(200).json({
            success: true,
            assignment
        });
    } catch (error) {
        console.error('Error fetching assignment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve assignment.'
        });
    }
};

// POST /assignments/add
const createAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.create({
            ...req.body,
            createdBy: req.user?.id || req.user?._id
        });

        res.status(201).json({
            success: true,
            message: 'Assignment created successfully.',
            assignment
        });
    } catch (error) {
        console.error('Error creating assignment:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create assignment.'
        });
    }
};

// PUT /assignments/update/:id
const updateAssignment = async (req, res) => {
    try {
        const updated = await Assignment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Assignment updated successfully.',
            assignment: updated
        });
    } catch (error) {
        console.error('Error updating assignment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update assignment.'
        });
    }
};

// DELETE /assignments/delete/:id
const deleteAssignment = async (req, res) => {
    try {
        const deleted = await Assignment.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Assignment deleted successfully.'
        });
    } catch (error) {
        console.error('Error deleting assignment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete assignment.'
        });
    }
};

module.exports = {
    getAllAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment
};