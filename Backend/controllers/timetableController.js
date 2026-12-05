const Timetable = require('../models/Timetable');

// GET /timetables/all
const getAllTimetables = async (req, res) => {
    try {
        const timetables = await Timetable.find().sort({ day: 1, startTime: 1 });
        res.status(200).json({ success: true, timetables });
    } catch (error) {
        console.error('Error fetching timetables:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve timetables.' });
    }
};

// GET /timetables/:id
const getTimetableById = async (req, res) => {
    try {
        const timetable = await Timetable.findById(req.params.id);
        if (!timetable) {
            return res.status(404).json({ success: false, message: 'Timetable entry not found.' });
        }
        res.status(200).json({ success: true, timetable });
    } catch (error) {
        console.error('Error fetching timetable:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve timetable entry.' });
    }
};

// POST /timetables/add
const createTimetable = async (req, res) => {
    try {
        const timetable = await Timetable.create(req.body);
        res.status(201).json({ success: true, message: 'Timetable added successfully.', timetable });
    } catch (error) {
        console.error('Error creating timetable:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to add timetable.' });
    }
};

// PUT /timetables/update/:id
const updateTimetable = async (req, res) => {
    try {
        const updated = await Timetable.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updated) {
            return res.status(404).json({ success: false, message: 'Timetable entry not found.' });
        }
        res.status(200).json({ success: true, message: 'Timetable updated.', timetable: updated });
    } catch (error) {
        console.error('Error updating timetable:', error);
        res.status(500).json({ success: false, message: 'Failed to update timetable.' });
    }
};

// DELETE /timetables/delete/:id
const deleteTimetable = async (req, res) => {
    try {
        const deleted = await Timetable.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Timetable entry not found.' });
        }
        res.status(200).json({ success: true, message: 'Timetable deleted.' });
    } catch (error) {
        console.error('Error deleting timetable:', error);
        res.status(500).json({ success: false, message: 'Failed to delete timetable.' });
    }
};

module.exports = {
    getAllTimetables,
    getTimetableById,
    createTimetable,
    updateTimetable,
    deleteTimetable
};