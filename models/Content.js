const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
    type: { type: String, enum: ['passage', 'lesson', 'objective', 'pyq'], required: true },
    language: { type: String, required: true },
    speed: { type: String },
    title: { type: String },
    content: { type: String },
    
    // ✅ YE NAYI FIELDS ADD KI HAIN (Objective Questions ke liye)
    question: { type: String },
    english: { type: String },
    marathi: { type: String },
    hindi: { type: String },
    options: { type: [String], default: [] },
    correctAnswer: { type: Number },
    isSpecial: { type: Boolean, default: false },

    isPremium: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Content', contentSchema);