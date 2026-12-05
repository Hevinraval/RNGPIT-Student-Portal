const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Admin = require('../models/Admin');

// Helper to generate JWT
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'rngpit_erp_secret_key',
    { expiresIn: '7d' }
  );
};

// POST /auth/register
const registerStudent = async (req, res) => {
  try {
    const { name, email, password, rollNumber, department, semester } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    const existingStudent = await Student.findOne({ email: email.toLowerCase().trim() });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'A student with this email is already registered.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const student = await Student.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      rollNumber,
      department,
      semester: semester || 1,
      role: 'student',
    });

    const token = generateToken(student._id, 'student');

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: {
        _id: student._id,
        name: student.name,
        email: student.email,
        rollNumber: student.rollNumber,
        department: student.department,
        role: 'student',
      },
    });
  } catch (error) {
    console.error('Register Student Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to register student.',
    });
  }
};

// POST /auth/login & POST /auth/student-login
const studentLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    const student = await Student.findOne({ email: email.trim().toLowerCase() }).select('+password');

    if (!student) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!student.password) {
      return res.status(400).json({
        message: 'No password set for this student account. Please register or reset your password.',
      });
    }

    const isBcryptHash =
      typeof student.password === 'string' && student.password.startsWith('$2');

    const isMatch = isBcryptHash
      ? await bcrypt.compare(password, student.password)
      : password === student.password;

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: student._id, role: 'student' },
      process.env.JWT_SECRET || 'rngpit_secret_key',
      { expiresIn: '7d' }
    );

    const studentObj = student.toObject();
    delete studentObj.password;

    return res.status(200).json({
      message: 'Login successful',
      token,
      student: studentObj,
      user: { ...studentObj, role: 'student' },
    });
  } catch (error) {
    console.error('Student Login Error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};

// POST /auth/admin-login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.',
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let admin = await Admin.findOne({ email: cleanEmail }).select('+password');

    if (!admin) {
      admin = await Admin.findOneAndUpdate(
        { email: cleanEmail },
        {
          $setOnInsert: {
            name: 'Hevin Raval',
            email: cleanEmail,
            password: hashedPassword,
            role: 'admin',
          },
        },
        { upsert: true, new: true }
      ).select('+password');
    }

    const isMatch =
      admin.password && admin.password.startsWith('$2')
        ? await bcrypt.compare(password, admin.password)
        : password === admin.password;

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid Admin Email or Password',
      });
    }

    const token = generateToken(admin._id, 'admin');

    // Inside adminLogin (replace the res.status(200).json block):
    const adminObj = admin.toObject();
    delete adminObj.password;

    return res.status(200).json({
      success: true,
      message: 'Admin login successful.',
      token,
      user: {
        ...adminObj,
        role: 'admin',
      },
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during admin login.',
    });
  }
};

// POST /auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please enter your registered email address.',
      });
    }

    const student = await Student.findOne({ email: email.toLowerCase().trim() });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'No student account found with that email.',
      });
    }

    if (newPassword) {
      const salt = await bcrypt.genSalt(10);
      student.password = await bcrypt.hash(newPassword, salt);
      await student.save();

      return res.status(200).json({
        success: true,
        message: 'Password reset successfully. You can now log in.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Account verified. Enter a new password to complete reset.',
    });
  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process password reset.',
    });
  }
};

// GET /auth/me
const getMe = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
      admin: req.user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile.',
    });
  }
};

module.exports = {
  studentLogin,
  adminLogin,
  registerStudent,
  forgotPassword,
  getMe,
};