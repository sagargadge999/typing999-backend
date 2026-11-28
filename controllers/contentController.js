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

// ✅ UPDATED: Get Objective Questions (Supports Speed for Special Objectives & PYQ)
const getObjectiveQuestions = async (req, res) => {
    try {
        const { language, count, speed } = req.query;
        
        let query = { type: 'objective', language };
        
        // Agar speed query me aayi hai (Special Objectives ke liye)
        if (speed) {
            query.speed = speed;
            query.isSpecial = true; 
        } else {
            // Normal test me sirf non-special dikhana hai
            query.isSpecial = { $ne: true }; 
        }

        if (count && count !== 'all') {
            const questions = await Content.aggregate([
                { $match: query },
                { $sample: { size: parseInt(count) } }
            ]);
            return res.json(questions);
        }
        
        const questions = await Content.find(query);
        res.json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPassages, getLessons, getObjectiveQuestions };