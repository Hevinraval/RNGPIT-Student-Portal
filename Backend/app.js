require('dotenv').config();

const express = require('express');
const cors = require('cors');

// Database configuration
const connectDB = require('./config/database');

// Import Route Handlers
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const resultRoutes = require('./routes/resultRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ===============================
// DATABASE CONNECTION
// ===============================
connectDB();

// ===============================
// GLOBAL MIDDLEWARES
// ===============================
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===============================
// HEALTH CHECK / TEST ROUTE
// ===============================
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RNGPIT ERP Backend API Running',
    timestamp: new Date().toISOString(),
  });
});

// ===============================
// API ROUTES MOUNTING
// ===============================
app.use('/auth', authRoutes);
app.use('/students', studentRoutes);
app.use('/results', resultRoutes);
app.use('/faculties', facultyRoutes);
app.use('/notices', noticeRoutes);
app.use('/attendance', attendanceRoutes);
app.use('/assignments', assignmentRoutes);
app.use('/timetables', timetableRoutes);
app.use('/subjects', subjectRoutes);
app.use('/admin', adminRoutes);

// ===============================
// 404 CATCH-ALL ROUTE HANDLER
// ===============================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ===============================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ===============================
app.use((error, req, res, next) => {
  console.error('SERVER ERROR:', error);

  const statusCode = error.status || error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
    ...(process.env.NODE_ENV !== 'production' && { stack: error.stack }),
  });
});

module.exports = app;