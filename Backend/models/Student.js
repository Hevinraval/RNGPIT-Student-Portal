const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    enrollmentNo: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    semester: { type: Number, required: true },
    phone: { type: String },
    role: { type: String, default: 'Student' },
  },
  { timestamps: true }
);

studentSchema.index({ enrollmentNo: 1, department: 1, semester: 1 });

module.exports = mongoose.model('Student', studentSchema);