const express = require('express');
const router = express.Router();

const {
    getAllResults,
    getResultsByStudent,
    addResult,
    updateResult,
    deleteResult
} = require('../controllers/resultController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Static & prefixed routes MUST come before /:studentId
router.get('/all', getAllResults);
router.get('/', getAllResults);
router.get('/student/:studentId', getResultsByStudent);

router.post('/add', authorize('admin', 'Admin', 'faculty', 'Faculty'), addResult);
router.post('/', authorize('admin', 'Admin', 'faculty', 'Faculty'), addResult);
router.put('/update/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateResult);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteResult);

// Dynamic parameter routes MUST be last
router.get('/:studentId', getResultsByStudent);
router.put('/:id', authorize('admin', 'Admin', 'faculty', 'Faculty'), updateResult);
router.delete('/:id', authorize('admin', 'Admin'), deleteResult);

module.exports = router;