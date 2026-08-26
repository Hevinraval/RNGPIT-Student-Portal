const express = require('express');

const Notice =
require('../models/Notice');

const router = express.Router();


// ADD NOTICE

router.post('/add', async (req, res) => {

    try {

        const notice =
            await Notice.create(req.body);

        res.status(201).json({

            success: true,

            notice
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});


// GET ALL NOTICES

router.get('/all', async (req, res) => {

    try {

        const notices =
            await Notice.find()
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,

            notices
        });

    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message
        });
    }
});

// UPDATE NOTICE

router.put('/update/:id', async (req, res) => {

    try {

        const notice = await Notice.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json({
            success: true,
            notice
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// DELETE NOTICE

router.delete('/delete/:id', async (req, res) => {

    try {

        await Notice.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Notice Deleted'
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;