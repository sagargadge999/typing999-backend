const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    testType: { type: String, enum: ['typing', 'objective', 'speed', 'lesson'], required: true },
    language: { type: String, required: true },
    score: { type: Number },
    wpm: { type: Number },
    accuracy: { type: Number },
    totalWords: { type: Number },
    details: { type: Object },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', resultSchema);