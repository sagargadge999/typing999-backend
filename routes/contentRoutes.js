const express = require('express');
const router = express.Router();
const { getPassages, getLessons, getObjectiveQuestions } = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');
const Content = require('../models/Content');
const Config = require('../models/Config');

// ✅ PROTECTED ROUTES (User data fetch karne ke liye)
router.get('/passages', protect, getPassages);
router.get('/lessons', protect, getLessons);
router.get('/questions', protect, getObjectiveQuestions);

// ✅ UNPROTECTED ROUTE (Live Sync ke liye — bina token ke bhi chalega)
// Isse user panel bina login refresh kiye check kar sakta hai ki naya data aaya kya
router.get('/last-updated', async (req, res) => {
    try {
        const latest = await Content.findOne().sort({ updatedAt: -1 });
        res.json({ 
            lastUpdated: latest ? latest.updatedAt.getTime() : 0 
        });
    } catch (e) {
        res.json({ lastUpdated: 0 });
    }
});

// ✅ NAYA ROUTE: Dynamic Payment Config (Rates & Razorpay Key)
// User panel is route se live prices fetch karega
router.get('/payment-config', async (req, res) => {
    try {
        const config = await Config.findOne({ key: 'payment' });
        res.json(config ? config.value : {});
    } catch (e) {
        res.json({});
    }
});

module.exports = router;