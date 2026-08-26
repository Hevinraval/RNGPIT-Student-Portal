require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const resultRoutes = require('./routes/resultRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();


// ===============================
// DATABASE
// ===============================

connectDB();


// ===============================
// MIDDLEWARE
// ===============================

app.use(
    cors({
        origin: 'http://localhost:5173',
        credentials: true
    })
);

app.use(express.json());


// ===============================
// TEST ROUTE
// ===============================

app.get('/', (req, res) => {

    res.json({
        success: true,
        message: 'RNGPIT ERP Backend Running'
    });

});


// ===============================
// AUTH ROUTES
// ===============================

app.use(
    '/auth',
    authRoutes
);


// ===============================
// STUDENT ROUTES
// ===============================

app.use(
    '/students',
    studentRoutes
);


// ===============================
// RESULT ROUTES
// ===============================

app.use(
    '/results',
    resultRoutes
);


// ===============================
// FACULTY ROUTES
// ===============================

app.use(
    '/faculties',
    facultyRoutes
);


// ===============================
// NOTICE ROUTES
// ===============================

app.use(
    '/notices',
    noticeRoutes
);


// ===============================
// ATTENDANCE ROUTES
// ===============================

app.use(
    '/attendance',
    attendanceRoutes
);


// ===============================
// 404 HANDLER
// ===============================

app.use((req, res) => {

    res.status(404).json({

        success: false,

        message:
            `Route ${req.method} ${req.originalUrl} not found`

    });

});


// ===============================
// ERROR HANDLER
// ===============================

app.use((error, req, res, next) => {

    console.error(
        'SERVER ERROR:',
        error
    );

    res.status(
        error.status || 500
    ).json({

        success: false,

        message:
            error.message ||
            'Internal Server Error'

    });

});


// ===============================
// EXPORT
// ===============================

module.exports = app;