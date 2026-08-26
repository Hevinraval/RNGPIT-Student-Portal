const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(

    {

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        image: {
            type: String,
            default: ''
        },

        rollNumber: {
            type: String,
            required: true
        },

        department: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ['student', 'admin'],
            default: 'student'
        }

    },

    {
        timestamps: true
    }

);

module.exports =
    mongoose.model('Student', studentSchema);