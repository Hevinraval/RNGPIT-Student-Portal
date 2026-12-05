const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Subject name is required'],
            trim: true
        },
        code: {
            type: String,
            required: [true, 'Subject code is required'],
            unique: true, // Automatically creates the { code: 1 } index—do not add index: true or schema.index({ code: 1 })
            uppercase: true,
            trim: true
        },
        department: {
            type: String,
            required: [true, 'Department is required'],
            trim: true
        },
        semester: {
            type: Number,
            required: [true, 'Semester is required'],
            min: 1,
            max: 8
        },
        credits: {
            type: Number,
            default: 3
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Subject', subjectSchema);