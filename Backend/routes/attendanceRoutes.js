const express = require('express');
const router = express.Router();
const {
  getAllAttendance,
  markAttendance,
  updateAttendance,
  deleteAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/all', getAllAttendance);
router.get('/', getAllAttendance);
router.post('/mark', authorize('admin', 'Admin', 'faculty', 'Faculty'), markAttendance);
router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), markAttendance);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateAttendance);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteAttendance);

module.exports = router;