const express = require('express');
const router = express.Router();

const {
    getAllFaculties,
    getFacultyById,
    addFaculty,
    updateFaculty,
    deleteFaculty
} = require('../controllers/facultyController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Static routes MUST come before /:id
router.get('/all', getAllFaculties);
router.get('/', getAllFaculties);
router.post('/add', authorize('admin', 'Admin'), addFaculty);
router.post('/', authorize('admin', 'Admin'), addFaculty);
router.put('/update/:id', authorize('admin', 'Admin'), updateFaculty);
router.delete('/delete/:id', authorize('admin', 'Admin'), deleteFaculty);

// Dynamic :id routes MUST be last
router.get('/:id', getFacultyById);
router.put('/:id', authorize('admin', 'Admin'), updateFaculty);
router.delete('/:id', authorize('admin', 'Admin'), deleteFaculty);

module.exports = router;