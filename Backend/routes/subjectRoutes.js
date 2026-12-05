const express = require('express');
const router = express.Router();

const {
    getAllSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject
} = require('../controllers/subjectController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Student, Faculty & Admin access
router.get('/all', getAllSubjects);
router.get('/', getAllSubjects);
router.get('/:id', getSubjectById);

// Admin & Faculty management
router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), createSubject);
router.post('/', authorize('admin', 'Admin', 'faculty', 'Faculty'), createSubject);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateSubject);
router.put('/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateSubject);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteSubject);
router.delete('/:id', authorize('admin', 'Admin'), deleteSubject);

module.exports = router;