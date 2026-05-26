const express = require('express');
const XLSX = require('xlsx');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const fs = require('fs');

const Student = require('../models/Student');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const cloudinary = require('../config/cloudinary');

const router = express.Router();

// ================= MULTER CONFIG =================
const storage = multer.diskStorage({});
const upload = multer({ storage });


// ================= 1. PUBLIC AUTH ROUTES =================

// REGISTRATION
router.post('/register', upload.single('image'), async (req, res) => {
    try {
        const { name, email, password, rollNumber, department } = req.body;

        // CHECK EMPTY FIELDS
        if (!name || !email || !password || !rollNumber || !department) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        // CHECK EXISTING STUDENT
        const existingStudent = await Student.findOne({ email });
        if (existingStudent) {
            return res.status(400).json({
                success: false,
                message: 'Student already exists'
            });
        }

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        // IMAGE URL
        let imageUrl = '';

        // CLOUDINARY IMAGE UPLOAD
        if (req.file) {
            try {
                const result = await cloudinary.uploader.upload(req.file.path, {
                    folder: 'student_management'
                });
                imageUrl = result.secure_url;
            } catch (cloudError) {
                console.error(cloudError);
                return res.status(500).json({
                    success: false,
                    message: 'Cloudinary Upload Failed'
                });
            } finally {
                // Remove temp file from local system storage safely
                if (fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }
            }
        }

        // CREATE STUDENT
        const student = new Student({
            name,
            email,
            password: hashedPassword,
            rollNumber,
            department,
            image: imageUrl
        });

        // SAVE TO DATABASE
        await student.save();

        // TOKEN
        const token = jwt.sign(
            { id: student._id, role: student.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // SUCCESS RESPONSE
        res.status(201).json({
            success: true,
            message: 'Registration Successful',
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                role: student.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // FIND STUDENT
        const student = await Student.findOne({ email });
        if (!student) {
            return res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // PASSWORD CHECK
        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // TOKEN
        const token = jwt.sign(
            { id: student._id, role: student.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // RESPONSE
        res.status(200).json({
            success: true,
            message: 'Login Successful',
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                role: student.role,
                image: student.image
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;

        const student = await Student.findOne({ email });
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'User Not Found'
            });
        }

        // CREATE RESET TOKEN
        const resetToken = jwt.sign(
            { id: student._id },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        res.status(200).json({
            success: true,
            message: 'Reset Token Generated',
            resetToken
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
});


// ================= 2. PROTECTED BASE ROUTING (STATIC TEXT) =================

// DASHBOARD PROFILE DATA
router.get('/dashboard', authMiddleware, async (req, res) => {
    try {
        const student = await Student.findById(req.user.id).select('-password');
        res.status(200).json({
            success: true,
            user: student
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
});

// FETCH ALL STUDENTS LIST
router.get('/all', authMiddleware, async (req, res) => {
    try {
        const students = await Student.find().select('-password');
        res.status(200).json({
            success: true,
            students
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
});


// ================= 3. ADMIN PRIVILEGE STATIC ROUTES =================

// GET LIVE METRICS & DEPT DISTRIBUTION (Moved above dynamic routes to stop route crash)
router.get('/analytics-data', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        
        // Dynamic aggregation matching uppercase variations
        const distribution = await Student.aggregate([
            {
                $group: {
                    _id: { $toUpper: '$department' },
                    value: { $sum: 1 }
                }
            },
            {
                $project: {
                    name: '$_id',
                    value: 1,
                    _id: 0
                }
            }
        ]);

        const departmentCount = distribution.length;

        res.status(200).json({
            success: true,
            totalStudents,
            departmentCount,
            pieData: distribution.length > 0 ? distribution : [{ name: 'NONE', value: 0 }]
        });

    } catch (error) {
        console.error('Analytics Fetch Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// EXPORT SHEET VIA EXCEL
router.get('/export-excel', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const students = await Student.find();
        
        const data = students.map((student) => ({
            Name: student.name,
            Email: student.email,
            RollNumber: student.rollNumber,
            Department: student.department
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

        const buffer = XLSX.write(workbook, {
            type: 'buffer',
            bookType: 'xlsx'
        });

        res.setHeader('Content-Disposition', 'attachment; filename=students.xlsx');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Export Failed'
        });
    }
});


// ================= 4. PARAMETERIZED ROUTES (KEEP AT THE BOTTOM) =================

// RESET PASSWORD VIA TOKEN PATH
router.put('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        // VERIFY TOKEN
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // HASH NEW PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        // UPDATE PASSWORD
        await Student.findByIdAndUpdate(decoded.id, {
            password: hashedPassword
        });

        res.status(200).json({
            success: true,
            message: 'Password Reset Successful'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Invalid or Expired Token'
        });
    }
});

// UPDATE STUDENT BY PARAMETER ID
router.put('/update/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, rollNumber, department } = req.body; 

        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            { name, email, rollNumber, department },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedStudent) {
            return res.status(404).json({
                success: false,
                message: 'Student Not Found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Student Updated Successfully',
            student: updatedStudent
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// DELETE STUDENT BY PARAMETER ID
router.delete('/delete/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const student = await Student.findByIdAndDelete(id);
        
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Student Deleted Successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
});

module.exports = router;