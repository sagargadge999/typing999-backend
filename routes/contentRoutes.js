const express = require('express');
const router = express.Router();
const { getPassages, getLessons, getObjectiveQuestions } = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');
const Content = require('../models/Content');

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

module.exports = router;