const express = require('express');
const router = express.Router();
const { getPassages, getLessons, getObjectiveQuestions } = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');
const Content = require('../models/Content');
const Config = require('../models/Config'); // ✅ ADD THIS

// ... (purane routes waise hi rahenge)

// ✅ NAYE PUBLIC ROUTES
router.get('/config/social', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'social' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

router.get('/config/contact', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'contact' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

router.get('/config/promotions', async (req, res) => {
    try {
        const c = await Config.findOne({ key: 'promotions' });
        res.json(c ? c.value : {});
    } catch (e) { res.json({}); }
});

module.exports = router;