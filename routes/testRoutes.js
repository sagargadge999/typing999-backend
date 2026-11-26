const express = require('express');
const router = express.Router();
const { submitResult, getHistory } = require('../controllers/testController');
const { protect } = require('../middleware/authMiddleware');

router.post('/submit', protect, submitResult);
router.get('/history', protect, getHistory);

module.exports = router;