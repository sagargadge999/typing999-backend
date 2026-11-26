const Content = require('../models/Content');

// Get Passages (by lang & speed)
const getPassages = async (req, res) => {
    try {
        const { language, speed } = req.query;
        const passages = await Content.find({ type: 'passage', language, speed });
        res.json(passages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Lessons
const getLessons = async (req, res) => {
    try {
        const { language } = req.query;
        const lessons = await Content.find({ type: 'lesson', language });
        res.json(lessons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Objective Questions
const getObjectiveQuestions = async (req, res) => {
    try {
        const { language, count } = req.query;
        if (count && count !== 'all') {
            const questions = await Content.aggregate([
                { $match: { type: 'objective', language: language } },
                { $sample: { size: parseInt(count) } }
            ]);
            return res.json(questions);
        }
        const questions = await Content.find({ type: 'objective', language });
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPassages, getLessons, getObjectiveQuestions };