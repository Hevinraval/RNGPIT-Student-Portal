const express = require('express');
const router = express.Router();

const {
  studentLogin,
  adminLogin,
  registerStudent,
  forgotPassword,
  getMe,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Public Auth Routes
router.post('/login', studentLogin);
router.post('/student-login', studentLogin);
router.post('/admin-login', adminLogin);
router.post('/register', registerStudent);
router.post('/forgot-password', forgotPassword);

// Protected Auth Routes
router.get('/me', protect, getMe);

module.exports = router;