const express = require('express');
const router = express.Router();

const {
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
} = require('../controllers/adminController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin', 'Admin'));

// Analytics
router.get('/analytics/students', getStudentAnalytics);
router.get('/analytics/attendance', getAttendanceAnalytics);

// Students
router.get('/students', getAllStudents);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deleteStudent);

// Faculty
router.get('/faculties', getAllFaculty);
router.post('/faculties', addFaculty);
router.put('/faculties/:id', updateFaculty);
router.delete('/faculties/:id', deleteFaculty);

// Notices
router.get('/notices', getAllNotices);
router.post('/notices', addNotice);
router.put('/notices/:id', updateNotice);
router.delete('/notices/:id', deleteNotice);

// Results
router.get('/results', getAllResults);
router.post('/results', addResult);
router.put('/results/:id', updateResult);
router.delete('/results/:id', deleteResult);

// Attendance
router.get('/attendance', getAllAttendance);

module.exports = router;