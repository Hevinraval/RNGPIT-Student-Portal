const express = require('express');
const router = express.Router();

const {
    getAllAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment
} = require('../controllers/assignmentController');

const { protect, authorize } = require('../middleware/authMiddleware');

// Protect all assignment routes
router.use(protect);

// Student, Faculty & Admin access
router.get('/all', getAllAssignments);
router.get('/', getAllAssignments);
router.get('/:id', getAssignmentById);

// Admin & Faculty management routes
router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), createAssignment);
router.post('/', authorize('admin', 'Admin', 'faculty', 'Faculty'), createAssignment);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateAssignment);
router.put('/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateAssignment);
router.delete('/delete/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), deleteAssignment);
router.delete('/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), deleteAssignment);

module.exports = router;