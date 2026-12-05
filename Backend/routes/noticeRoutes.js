const express = require('express');
const router = express.Router();
const { getAllNotices, addNotice, updateNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/all', getAllNotices);
router.get('/', getAllNotices);
router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), addNotice);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateNotice);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteNotice);

module.exports = router;