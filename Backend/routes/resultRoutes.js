const express = require('express');

const Result = require('../models/Result');

const authMiddleware =
    require('../middleware/authMiddleware');

const adminMiddleware =
    require('../middleware/adminMiddleware');

const router = express.Router();




// =====================================================
// TEST ROUTE
// GET /results/test
// =====================================================

router.get(
    '/test',
    (req, res) => {

        res.status(200).json({
            success: true,
            message: 'Result routes working'
        });

    }
);


// =====================================================
// ADD RESULT
// POST /results/add
// =====================================================

router.post(
    '/add',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const {
                student,
                semester,
                sgpa,
                cgpa,
                subjects
            } = req.body;


            // VALIDATION

            if (!student) {

                return res.status(400).json({
                    success: false,
                    message: 'Student is required'
                });

            }


            if (
                semester === undefined ||
                semester === null
            ) {

                return res.status(400).json({
                    success: false,
                    message: 'Semester is required'
                });

            }


            if (
                sgpa === undefined ||
                sgpa === null
            ) {

                return res.status(400).json({
                    success: false,
                    message: 'SGPA is required'
                });

            }


            if (
                cgpa === undefined ||
                cgpa === null
            ) {

                return res.status(400).json({
                    success: false,
                    message: 'CGPA is required'
                });

            }


            // CREATE RESULT

            const result =
                await Result.create({

                    student,

                    semester,

                    sgpa,

                    cgpa,

                    subjects:
                        Array.isArray(subjects)
                            ? subjects
                            : []

                });


            return res.status(201).json({

                success: true,

                message:
                    'Result Added Successfully',

                result

            });

        } catch (error) {

            console.error(
                'ADD RESULT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to add result'

            });

        }

    }
);


// =====================================================
// GET ALL RESULTS
// GET /results/all
// =====================================================

router.get(
    '/all',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const results =
                await Result.find()
                    .populate(
                        'student',
                        'name rollNumber department email'
                    )
                    .sort({
                        semester: 1
                    });


            return res.status(200).json({

                success: true,

                results

            });

        } catch (error) {

            console.error(
                'GET RESULTS ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to fetch results'

            });

        }

    }
);


// =====================================================
// GET SINGLE RESULT
// GET /results/:id
// =====================================================

router.get(
    '/:id',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const result =
                await Result.findById(
                    req.params.id
                )
                .populate(
                    'student',
                    'name rollNumber department email'
                );


            if (!result) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Result not found'

                });

            }


            return res.status(200).json({

                success: true,

                result

            });

        } catch (error) {

            console.error(
                'GET SINGLE RESULT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to fetch result'

            });

        }

    }
);


// =====================================================
// GET STUDENT RESULTS
// GET /results/student/:id
// =====================================================

router.get(
    '/student/:id',
    authMiddleware,
    async (req, res) => {

        try {

            const results =
                await Result.find({
                    student: req.params.id
                })
                .sort({
                    semester: 1
                });


            return res.status(200).json({

                success: true,

                results

            });

        } catch (error) {

            console.error(
                'GET STUDENT RESULTS ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to fetch student results'

            });

        }

    }
);


// =====================================================
// UPDATE RESULT
// PUT /results/update/:id
// =====================================================

router.put(
    '/update/:id',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const {
                student,
                semester,
                sgpa,
                cgpa,
                subjects
            } = req.body;


            const result =
                await Result.findById(
                    req.params.id
                );


            if (!result) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Result not found'

                });

            }


            if (student !== undefined) {

                result.student =
                    student;

            }


            if (semester !== undefined) {

                result.semester =
                    semester;

            }


            if (sgpa !== undefined) {

                result.sgpa =
                    sgpa;

            }


            if (cgpa !== undefined) {

                result.cgpa =
                    cgpa;

            }


            if (subjects !== undefined) {

                result.subjects =
                    Array.isArray(subjects)
                        ? subjects
                        : [];

            }


            await result.save();


            const updatedResult =
                await Result.findById(
                    result._id
                )
                .populate(
                    'student',
                    'name rollNumber department email'
                );


            return res.status(200).json({

                success: true,

                message:
                    'Result Updated Successfully',

                result:
                    updatedResult

            });

        } catch (error) {

            console.error(
                'UPDATE RESULT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to update result'

            });

        }

    }
);


// =====================================================
// DELETE RESULT
// DELETE /results/delete/:id
// =====================================================

router.delete(
    '/delete/:id',
    authMiddleware,
    adminMiddleware,
    async (req, res) => {

        try {

            const result =
                await Result.findByIdAndDelete(
                    req.params.id
                );


            if (!result) {

                return res.status(404).json({

                    success: false,

                    message:
                        'Result not found'

                });

            }


            return res.status(200).json({

                success: true,

                message:
                    'Result Deleted Successfully'

            });

        } catch (error) {

            console.error(
                'DELETE RESULT ERROR:',
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    error.message ||
                    'Failed to delete result'

            });

        }

    }
);


// =====================================================
// EXPORT
// =====================================================

module.exports = router;