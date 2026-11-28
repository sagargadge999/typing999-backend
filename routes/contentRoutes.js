const express = require('express');
const router = express.Router();
const { getPassages, getLessons, getObjectiveQuestions } = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');
const Config = require('../models/Config');

// Protected Routes (User login ke baad inhe access karega)
router.get('/passages', protect, getPassages);
router.get('/lessons', protect, getLessons);
router.get('/questions', protect, getObjectiveQuestions);

// ============================================================
// ✅ PUBLIC ROUTES (User Panel ke liye - Bina Login ke chalenge)
// ============================================================

// 1. Live Update ke liye
router.get('/last-updated', async (req, res) => {
    try {
        const Content = require('../models/Content');
        const latest = await Content.findOne().sort({ updatedAt: -1 });
        res.json({ lastUpdated: latest ? latest.updatedAt.getTime() : 0 });
    } catch (e) { res.json({ lastUpdated: 0 }); }
});

// 2. Payment Config (Prices aur Razorpay key)
router.get('/payment-config', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'payment' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

// 3. Social Links
router.get('/config/social', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'social' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

// 4. Contact Details
router.get('/config/contact', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'contact' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

// 5. Promotions
router.get('/config/promotions', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'promotions' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

// ============================================================
// ✅ 6. CONJUNCTS (NEW - Admin panel se save hue conjuncts user panel ko bhejne ke liye)
// ============================================================
router.get('/conjuncts', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'marathi_conjuncts' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

module.exports = router;