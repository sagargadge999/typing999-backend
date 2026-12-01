const Content = require('../models/Content');

const getPassages = async (req, res) => {
    try {
        const { language, speed } = req.query;
        const passages = await Content.find({ type: 'passage', language, speed });
        res.json(passages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getLessons = async (req, res) => {
    try {
        const { language } = req.query;
        const lessons = await Content.find({ type: 'lesson', language });
        res.json(lessons);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getObjectiveQuestions = async (req, res) => {
    try {
        const { language, count, speed, special } = req.query;
        
        let query = { type: 'objective', language };
        
        if (speed) {
            query.speed = speed;
        }
        
        // ✅ Yahan special=true ya false ke hisaab se filter hoga
        if (special === 'true') {
            query.isSpecial = true;
        } else if (special === 'false') {
            query.isSpecial = false;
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