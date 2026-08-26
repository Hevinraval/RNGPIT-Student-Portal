const express = require('express');

const Faculty = require('../models/Faculty');

const router = express.Router();


// ADD FACULTY

router.post('/add', async (req, res) => {

    try {

        const faculty =
            await Faculty.create(req.body);

        res.status(201).json({

            success: true,

            faculty
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});


// GET FACULTY

router.get('/all', async (req, res) => {

    try {

        const faculty =
            await Faculty.find();

        res.status(200).json({

            success: true,

            faculty
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});

// UPDATE FACULTY
router.put('/update/:id', async (req, res) => {

    try {

        const faculty =
            await Faculty.findByIdAndUpdate(

                req.params.id,
                req.body,
                { new: true }
            );

        res.json({
            success: true,
            faculty
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE FACULTY

router.delete('/delete/:id', async (req, res) => {

    try {

        await Faculty.findByIdAndDelete(
            req.params.id
        );

        res.status(200).json({

            success: true,

            message: 'Faculty Deleted'
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});

module.exports = router;