const express = require('express');
const router = express.Router();

const {
    getAllStudents,
    getStudentAnalytics,
    getStudentDashboard,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Static routes MUST come before /:id
router.get('/all', authorize('admin', 'Admin', 'faculty', 'Faculty'), getAllStudents);
router.get('/analytics-data', authorize('admin', 'Admin', 'faculty', 'Faculty'), getStudentAnalytics);
router.get('/dashboard', getStudentDashboard);
router.get('/', authorize('admin', 'Admin', 'faculty', 'Faculty'), getAllStudents);

router.post('/add', authorize('admin', 'Admin'), createStudent);
router.post('/', authorize('admin', 'Admin'), createStudent);
router.put('/update/:id', authorize('admin', 'Admin'), updateStudent);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteStudent);

// Dynamic :id routes MUST be last
router.get('/:id', getStudentById);
router.put('/:id', authorize('admin', 'Admin'), updateStudent);
router.delete('/:id', authorize('admin', 'Admin'), deleteStudent);

module.exports = router;