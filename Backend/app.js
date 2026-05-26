require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/database');

const studentRoutes = require('./routes/studentRoutes');

const app = express();

// DATABASE CONNECTION
connectDB();

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// TEST ROUTE
app.get('/', (req, res) => {
    res.send('Backend Running');
});

// ROUTES
app.use('/students', studentRoutes);

module.exports = app;