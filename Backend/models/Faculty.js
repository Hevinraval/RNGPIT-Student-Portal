const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    employeeId: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['Faculty', 'Admin'], default: 'Faculty' },
  },
  { timestamps: true }
);

facultySchema.index({ employeeId: 1, department: 1 });

module.exports = mongoose.model('Faculty', facultySchema);