const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Environment variables load karein
dotenv.config();

// Database connect karein
connectDB();

const app = express();

// ============================================================
// MIDDLEWARE
// ============================================================
app.use(cors());
app.use(express.json({ limit: '10mb' })); // JSON data limit badha di taaki base64 images save ho sake

// ============================================================
// ROUTES
// ============================================================
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/content', require('./routes/contentRoutes'));
app.use('/api/test', require('./routes/testRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));

// ✅ NAYA: Admin Panel ke liye routes
app.use('/api/admin', require('./routes/adminRoutes'));

// ============================================================
// BASE ROUTE (Health Check)
// ============================================================
app.get('/', (req, res) => {
    res.send('Typing 999 Backend API is running perfectly! 🚀');
});

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================
app.use((err, req, res, next) => {
    console.error('❌ Server Error:', err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});