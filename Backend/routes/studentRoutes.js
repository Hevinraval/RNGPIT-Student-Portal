const express = require('express');
const XLSX = require('xlsx');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const Student = require('../models/Student');

const authMiddleware =
    require('../middleware/authMiddleware');

const adminMiddleware =
    require('../middleware/adminMiddleware');

const cloudinary =
    require('../config/cloudinary');

const router = express.Router();


// =====================================================
// MULTER
// =====================================================

const storage = multer.diskStorage({});

const upload = multer({
    storage
});


// =====================================================
// REGISTER
// POST /students/register
// =====================================================

router.post(
    '/register',
    upload.single('image'),
    async (req, res) => {

        try {

            const {
                name,
                email,
                password,
                rollNumber,
                department
            } = req.body;


            // VALIDATION

            if (
                !name ||
                !email ||
                !password ||
                !rollNumber ||
                !department
            ) {

                return res.status(400).json({
                    success: false,
                    message: 'All fields are required'
                });

            }


            // CHECK EXISTING EMAIL

            const existingEmail =
                await Student.findOne({
                    email
                });

            if (existingEmail) {

                return res.status(400).json({
                    success: false,
                    message: 'Student already exists'
                });

            }


            // CHECK EXISTING ROLL NUMBER

            const existingRoll =
                await Student.findOne({
                    rollNumber
                });

            if (existingRoll) {

                return res.status(400).json({
                    success: false,
                    message: 'Roll number already exists'
                });

            }


            // HASH PASSWORD

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );


            // IMAGE

            let imageUrl = '';


            if (req.file) {

                const cloudinaryResult =
                    await cloudinary.uploader.upload(
                        req.file.path
                    );

                imageUrl =
                    cloudinaryResult.secure_url;

            }


            // CREATE STUDENT

            const student =
                await Student.create({

                    name,

                    email,

                    password: hashedPassword,

                    rollNumber,

                    department,

                    image: imageUrl

                });


            // TOKEN

            const token =
                jwt.sign(
                    {
                        id: student._id,
                        role: student.role
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: '7d'
                    }
                );


            // RESPONSE

            return res.status(201).json({

                success: true,

                message:
                    'Registration Successful',

                token,

                student: {

                    _id: student._id,

                    id: student._id,

                    name: student.name,

                    email: student.email,

                    image: student.image,

                    rollNumber:
                        student.rollNumber,

                    department:
                        student.department,

                    role: student.role

                }

            });

        } catch (error) {

            console.error(
                'REGISTER ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Registration Failed'

            });

        }

    }
);


// =====================================================
// LOGIN
// POST /students/login
// =====================================================

router.post(
    '/login',
    async (req, res) => {

        try {

            const {
                email,
                password
            } = req.body;


            if (!email || !password) {

                return res.status(400).json({

                    success: false,

                    message:
                        'Email and password are required'

                });

            }


            // FIND USER

            const student =
                await Student.findOne({
                    email
                });


            if (!student) {

                return res.status(401).json({

                    success: false,

                    message:
                        'Invalid Email or Password'

                });

            }


            // PASSWORD CHECK

            const isMatch =
                await bcrypt.compare(
                    password,
                    student.password
                );


            if (!isMatch) {

                return res.status(401).json({

                    success: false,

                    message:
                        'Invalid Email or Password'

                });

            }


            // TOKEN

            const token =
                jwt.sign(
                    {
                        id: student._id,
                        role: student.role
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: '7d'
                    }
                );


            // RESPONSE

            return res.status(200).json({

                success: true,

                message:
                    'Login Successful',

                token,

                student: {

                    _id: student._id,

                    id: student._id,

                    name: student.name,

                    email: student.email,

                    image: student.image,

                    rollNumber:
                        student.rollNumber,

                    department:
                        student.department,

                    role: student.role

                }

            });

        } catch (error) {

            console.error(
                'LOGIN ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Server Error'

            });

        }

    }
);


// =====================================================
// DASHBOARD
// GET /students/dashboard
// =====================================================

router.get(
    '/dashboard',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const student =
                await Student.findById(
                    req.user.id
                )
                .select('-password');


            if (!student) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Student not found'

                });

            }


            return res.status(200).json({

                success: true,

                user: student

            });

        } catch (error) {

            console.error(
                'DASHBOARD ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    'Server Error'

            });

        }

    }
);


// =====================================================
// GET ALL STUDENTS
// GET /students/all
// =====================================================

router.get(
    '/all',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const students =
                await Student.find()
                    .select('-password');


            return res.status(200).json({

                success: true,

                students

            });

        } catch (error) {

            console.error(
                'GET STUDENTS ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    'Server Error'

            });

        }

    }
);


// =====================================================
// ANALYTICS
// GET /students/analytics-data
// =====================================================

router.get(
    '/analytics-data',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const students =
                await Student.find();


            const totalStudents =
                students.length;


            const departmentMap = {};


            students.forEach(
                (student) => {

                    const department =
                        student.department ||
                        'Unknown';


                    if (
                        departmentMap[
                            department
                        ]
                    ) {

                        departmentMap[
                            department
                        ]++;

                    } else {

                        departmentMap[
                            department
                        ] = 1;

                    }

                }
            );


            const pieData =
                Object.keys(
                    departmentMap
                ).map(
                    (department) => ({

                        name:
                            department,

                        value:
                            departmentMap[
                                department
                            ]

                    })
                );


            return res.status(200).json({

                success: true,

                totalStudents,

                departmentCount:
                    pieData.length,

                pieData

            });

        } catch (error) {

            console.error(
                'ANALYTICS ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    'Analytics Failed'

            });

        }

    }
);


// =====================================================
// EXPORT EXCEL
// GET /students/export-excel
// =====================================================

router.get(
    '/export-excel',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const students =
                await Student.find();


            const data =
                students.map(
                    (student) => ({

                        Name:
                            student.name,

                        Email:
                            student.email,

                        RollNumber:
                            student.rollNumber,

                        Department:
                            student.department

                    })
                );


            const worksheet =
                XLSX.utils.json_to_sheet(
                    data
                );


            const workbook =
                XLSX.utils.book_new();


            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                'Students'
            );


            const buffer =
                XLSX.write(
                    workbook,
                    {
                        type: 'buffer',
                        bookType: 'xlsx'
                    }
                );


            res.setHeader(
                'Content-Disposition',
                'attachment; filename=students.xlsx'
            );


            res.setHeader(
                'Content-Type',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );


            return res.send(buffer);

        } catch (error) {

            console.error(
                'EXPORT EXCEL ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    'Export Failed'

            });

        }

    }
);


// =====================================================
// UPDATE STUDENT
// PUT /students/update/:id
// =====================================================

router.put(
    '/update/:id',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const student =
                await Student.findById(
                    req.params.id
                );


            if (!student) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Student not found'

                });

            }


            const {
                name,
                email,
                rollNumber,
                department,
                image
            } = req.body;


            if (name !== undefined) {
                student.name = name;
            }

            if (email !== undefined) {
                student.email = email;
            }

            if (rollNumber !== undefined) {
                student.rollNumber =
                    rollNumber;
            }

            if (department !== undefined) {
                student.department =
                    department;
            }

            if (image !== undefined) {
                student.image = image;
            }


            await student.save();


            return res.status(200).json({

                success: true,

                message:
                    'Student Updated Successfully',

                student: {

                    _id: student._id,

                    name: student.name,

                    email: student.email,

                    image: student.image,

                    rollNumber:
                        student.rollNumber,

                    department:
                        student.department,

                    role: student.role

                }

            });

        } catch (error) {

            console.error(
                'UPDATE STUDENT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Update Failed'

            });

        }

    }
);


// =====================================================
// DELETE STUDENT
// DELETE /students/delete/:id
// ADMIN ONLY
// =====================================================

router.delete(
    '/delete/:id',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const student =
                await Student.findByIdAndDelete(
                    req.params.id
                );


            if (!student) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Student not found'

                });

            }


            return res.status(200).json({

                success: true,

                message:
                    'Student Deleted Successfully'

            });

        } catch (error) {

            console.error(
                'DELETE STUDENT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    'Delete Failed'

            });

        }

    }
);


// =====================================================
// TEST ROUTE
// GET /students/test
// =====================================================

router.get(
    '/test',
    (req, res) => {

        return res.status(200).json({

            success: true,

            message:
                'Student routes working'

        });

    }
);


// =====================================================
// EXPORT ROUTER
// =====================================================

module.exports = router;