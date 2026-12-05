const Attendance = require('../models/Attendance');

// GET /attendance/all & GET /attendance
const getAllAttendance = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate('student', 'name rollNumber enrollmentNo department semester email')
      .populate('subject', 'name code')
      .sort({ date: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      attendance: records,
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve attendance records.',
    });
  }
};

// POST /attendance/mark & POST /attendance/add (Single or Bulk Upsert)
const markAttendance = async (req, res) => {
  try {
    const { records, student, subject, date, status, department, semester } = req.body;

    // Bulk mark/update array of { student, subject, date, status, department, semester }
    if (Array.isArray(records) && records.length > 0) {
      const targetDate = new Date(date || records[0].date);
      targetDate.setHours(0, 0, 0, 0);

      const operations = records.map((item) => {
        const filter = {
          student: item.student,
          date: targetDate,
        };
        if (item.subject || subject) {
          filter.subject = item.subject || subject;
        }

        return {
          updateOne: {
            filter,
            update: {
              $set: {
                student: item.student,
                subject: item.subject || subject || undefined,
                date: targetDate,
                status: item.status || 'Present',
                department: item.department || department,
                semester: item.semester || semester,
                markedBy: req.user?._id,
              },
            },
            upsert: true,
          },
        };
      });

      await Attendance.bulkWrite(operations);

      return res.status(200).json({
        success: true,
        message: 'Attendance saved successfully.',
      });
    }

    // Single student record fallback
    const targetDate = new Date(date || Date.now());
    targetDate.setHours(0, 0, 0, 0);

    const filter = { student, date: targetDate };
    if (subject) filter.subject = subject;

    const record = await Attendance.findOneAndUpdate(
      filter,
      {
        student,
        subject: subject || undefined,
        date: targetDate,
        status: status || 'Present',
        department,
        semester,
        markedBy: req.user?._id,
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully.',
      record,
    });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to mark attendance.',
    });
  }
};

// PUT /attendance/update/:id
const updateAttendance = async (req, res) => {
  try {
    const updated = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance updated successfully.',
      record: updated,
    });
  } catch (error) {
    console.error('Error updating attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update attendance.',
    });
  }
};

// DELETE /attendance/delete/:id
const deleteAttendance = async (req, res) => {
  try {
    const deleted = await Attendance.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance record deleted.',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete attendance record.',
    });
  }
};

module.exports = {
  getAllAttendance,
  markAttendance,
  addAttendance: markAttendance,
  updateAttendance,
  deleteAttendance,
};