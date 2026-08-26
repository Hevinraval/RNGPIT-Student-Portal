const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Student',
            required: true
        },

        semester: {
            type: Number,
            required: true
        },

        sgpa: {
            type: Number,
            required: true
        },

        cgpa: {
            type: Number,
            required: true
        },

        subjects: [
            {
                name: {
                    type: String,
                    required: true
                },

                marks: {
                    type: Number,
                    required: true
                }
            }
        ]
    },
    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        'Result',
        resultSchema
    );