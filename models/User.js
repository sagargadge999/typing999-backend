const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photoBase64: { type: String, default: '' },
    courses: { type: Map, of: Number, default: {} },

    // ✅ SESSION FIELDS (single-device login)
    activeSession: { type: String, default: null },
    activeDeviceName: { type: String, default: null },
    activeDeviceInfo: { type: String, default: null },
    lastActive: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);