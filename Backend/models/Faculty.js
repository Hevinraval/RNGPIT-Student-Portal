const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(

    {

        name: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true,
            unique: true
        },

        department: {
            type: String,
            required: true
        },

        designation: {
            type: String,
            required: true
        },

        image: {
            type: String,
            default: ''
        }
    },

    {
        timestamps: true
    }
);

module.exports =
    mongoose.model(
        'Faculty',
        facultySchema
    );