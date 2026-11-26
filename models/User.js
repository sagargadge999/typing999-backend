const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photoBase64: { type: String, default: '' },
    courses: { type: Map, of: Number, default: {} },
    activeSession: { type: String, default: null },
    lastActive: { type: Number, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);