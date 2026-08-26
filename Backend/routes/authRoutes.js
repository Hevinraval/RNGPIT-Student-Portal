const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Student = require('../models/Student');

const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


// =====================================================
// STUDENT LOGIN
// POST /auth/login
// =====================================================

router.post('/login', async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {

            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });

        }


        const student = await Student.findOne({
            email: email.toLowerCase().trim()
        });


        if (!student) {

            return res.status(401).json({
                success: false,
                message: 'Invalid Email or Password'
            });

        }


        // ==========================================
        // DO NOT ALLOW ADMIN THROUGH STUDENT LOGIN
        // ==========================================

        if (student.role === 'admin') {

            return res.status(403).json({
                success: false,
                message: 'Admin account. Please use Admin Login.'
            });

        }


        const isMatch = await bcrypt.compare(
            password,
            student.password
        );


        if (!isMatch) {

            return res.status(401).json({
                success: false,
                message: 'Invalid Email or Password'
            });

        }


        const token = jwt.sign(

            {
                id: student._id,
                role: student.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: '7d'
            }

        );


        const user = {

            id: student._id,

            _id: student._id,

            name: student.name,

            email: student.email,

            image: student.image || '',

            rollNumber: student.rollNumber || '',

            department: student.department || '',

            role: student.role

        };


        return res.status(200).json({

            success: true,

            message: 'Student login successful',

            token,

            user

        });

    }

    catch (error) {

        console.error(
            'Student Login Error:',
            error
        );

        return res.status(500).json({

            success: false,

            message: 'Server Error'

        });

    }

});



// =====================================================
// ADMIN LOGIN
// POST /auth/admin-login
// =====================================================

router.post('/admin-login', async (req, res) => {

    try {

        const { email, password } = req.body;


        if (!email || !password) {

            return res.status(400).json({

                success: false,

                message: 'Admin email and password are required'

            });

        }


        const admin = await Student.findOne({

            email: email.toLowerCase().trim()

        });


        if (!admin) {

            return res.status(401).json({

                success: false,

                message: 'Invalid Admin Email or Password'

            });

        }


        // ==========================================
        // ONLY ADMIN CAN LOGIN HERE
        // ==========================================

        if (admin.role !== 'admin') {

            return res.status(403).json({

                success: false,

                message: 'This account is not an admin account.'

            });

        }


        const isMatch = await bcrypt.compare(

            password,

            admin.password

        );


        if (!isMatch) {

            return res.status(401).json({

                success: false,

                message: 'Invalid Admin Email or Password'

            });

        }


        const token = jwt.sign(

            {

                id: admin._id,

                role: 'admin'

            },

            process.env.JWT_SECRET,

            {

                expiresIn: '7d'

            }

        );


        // ==========================================
        // IMPORTANT
        // RETURN "user", NOT ONLY "student"
        // ==========================================

        const user = {

            id: admin._id,

            _id: admin._id,

            name: admin.name,

            email: admin.email,

            image: admin.image || '',

            rollNumber: admin.rollNumber || '',

            department: admin.department || '',

            role: 'admin'

        };


        return res.status(200).json({

            success: true,

            message: 'Admin login successful',

            token,

            user

        });

    }

    catch (error) {

        console.error(

            'Admin Login Error:',

            error

        );

        return res.status(500).json({

            success: false,

            message: 'Server Error'

        });

    }

});



// =====================================================
// CURRENT USER
// GET /auth/me
// =====================================================

router.get(
    '/me',
    authMiddleware,
    async (req, res) => {

        try {

            const user = await Student.findById(
                req.user.id
            ).select('-password');


            if (!user) {

                return res.status(404).json({

                    success: false,

                    message: 'User not found'

                });

            }


            return res.status(200).json({

                success: true,

                user

            });

        }

        catch (error) {

            console.error(

                'Auth Me Error:',
                error

            );

            return res.status(500).json({

                success: false,

                message: 'Server Error'

            });

        }

    }
);


module.exports = router;