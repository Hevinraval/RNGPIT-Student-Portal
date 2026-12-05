const express = require('express');
const router = express.Router();

const {
    getAllTimetables,
    getTimetableById,
    createTimetable,
    updateTimetable,
    deleteTimetable
} = require('../controllers/timetableController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Student, Faculty & Admin access
router.get('/all', getAllTimetables);
router.get('/', getAllTimetables);
router.get('/:id', getTimetableById);

// Admin & Faculty management
router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), createTimetable);
router.post('/', authorize('admin', 'Admin', 'faculty', 'Faculty'), createTimetable);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateTimetable);
router.put('/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateTimetable);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteTimetable);
router.delete('/:id', authorize('admin', 'Admin'), deleteTimetable);

module.exports = router;