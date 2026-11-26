const express = require('express');
const router = express.Router();
const { getPassages, getLessons, getObjectiveQuestions } = require('../controllers/contentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/passages', protect, getPassages);
router.get('/lessons', protect, getLessons);
router.get('/questions', protect, getObjectiveQuestions);

module.exports = router;