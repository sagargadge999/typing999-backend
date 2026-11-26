const Result = require('../models/Result');

// Submit Test
const submitResult = async (req, res) => {
    try {
        const result = await Result.create({
            userId: req.user._id,
            ...req.body
        });
        res.status(201).json({ message: 'Result saved', result });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get History
const getHistory = async (req, res) => {
    try {
        const results = await Result.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(100);
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { submitResult, getHistory };