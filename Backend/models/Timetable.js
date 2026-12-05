const mongoose = require('mongoose');

const periodSchema = new mongoose.Schema(
  {
    periodNumber: {
      type: Number,
      required: true,
    },
    startTime: {
      type: String,
      required: true, // e.g., "09:00 AM"
    },
    endTime: {
      type: String,
      required: true, // e.g., "10:00 AM"
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true,
    },
    roomNumber: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: true }
);

const dayScheduleSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true,
    },
    periods: [periodSchema],
  },
  { _id: false }
);

const timetableSchema = new mongoose.Schema(
  {
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
    },
    division: {
      type: String,
      default: 'A',
      trim: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'], // e.g., "2025-2026"
    },
    schedule: [dayScheduleSchema],
  },
  { timestamps: true }
);

// Compound index to ensure uniqueness for department + semester + division per academic year
timetableSchema.index(
  { department: 1, semester: 1, division: 1, academicYear: 1 },
  { unique: true }
);

module.exports = mongoose.model('Timetable', timetableSchema);