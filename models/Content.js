const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
    type: { type: String, enum: ['passage', 'lesson', 'objective', 'pyq'], required: true },
    language: { type: String, required: true },
    speed: { type: String },
    title: { type: String },
    content: { type: String },
    questions: { type: Array },
    isPremium: { type: Boolean, default: true }
});

module.exports = mongoose.model('Content', contentSchema);