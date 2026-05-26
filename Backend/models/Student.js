const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a name'],
            trim: true
        },

        email: {
            type: String,
            required: [true, 'Please provide an email address'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [
                /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                'Please provide a valid email address'
            ]
        },

        password: {
            type: String,
            required: [true, 'Please provide a password'],
            minlength: [6, 'Password must be at least 6 characters long']
        },

        rollNumber: {
            type: String,
            required: [true, 'Please provide a roll number'],
            unique: true,
            trim: true
        },

        department: {
            type: String,
            required: [true, 'Please specify a department'],
            trim: true
        },

        image: {
            type: String,
            default: ''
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

// REMOVE PASSWORD FROM RESPONSE
studentSchema.methods.toJSON = function () {

    const student = this.toObject();

    delete student.password;

    return student;
};

module.exports = mongoose.model(
    'Student',
    studentSchema
);