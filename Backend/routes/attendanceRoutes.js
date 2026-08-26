const express = require('express');

const Attendance =
require('../models/Attendance');

const router = express.Router();


// MARK ATTENDANCE

router.post('/mark', async (req, res) => {

    try {

        console.log(req.body);

        const {
            student,
            subject,
            status
        } = req.body;

        if (
            !student ||
            !subject ||
            !status
        ) {

            return res.status(400).json({

                success: false,

                message: 'All fields required'
            });
        }

        const attendance =
            await Attendance.create({

                student,
                subject,
                status
            });

        res.status(201).json({

            success: true,

            message: 'Attendance Marked',

            attendance
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});


// GET ALL ATTENDANCE

router.get('/all', async (req, res) => {

    try {

        const attendance =
            await Attendance.find()
            .populate(

                'student',

                'name rollNumber department'
            );

        res.status(200).json({

            success: true,

            attendance
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});


// GET STUDENT ATTENDANCE

router.get('/student/:id', async (req, res) => {

    try {

        const attendance =
            await Attendance.find({

                student: req.params.id
            });

        res.status(200).json({

            success: true,

            attendance
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});


// DELETE ATTENDANCE

router.delete('/delete/:id', async (req, res) => {

    try {

        await Attendance.findByIdAndDelete(
            req.params.id
        );

        res.status(200).json({

            success: true,

            message: 'Attendance Deleted'
        });

    } catch (error) {

        res.status(500).json({  

            success: false,

            message: error.message
        });
    }
});

router.get('/analytics', async (req, res) => {

    try {

        const Attendance =
            require('../models/Attendance');

        const Student =
            require('../models/Student');

        const totalStudents =
            await Student.countDocuments();

        const attendanceRecords =
            await Attendance.find();

        let present = 0;

        attendanceRecords.forEach((item) => {

            if (item.status === 'Present') {

                present++;
            }
        });

        const absent =
            totalStudents - present;

        const percentage =
            totalStudents > 0

                ? (
                    (present / totalStudents) * 100
                ).toFixed(2)

                : 0;

        res.json({

            success: true,

            totalStudents,

            present,

            absent,

            percentage
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});

module.exports = router;