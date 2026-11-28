const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Session stale after 5 minutes of no heartbeat
const SESSION_TIMEOUT = 5 * 60 * 1000;

// ============================================================
// REGISTER
// ============================================================
const registerUser = async (req, res) => {
    const { name, email, password, deviceName, deviceInfo } = req.body;
    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 12);

        const user = await User.create({
            name, email, password: hashedPassword,
            activeSession: sessionId,
            activeDeviceName: deviceName || 'Unknown Device',
            activeDeviceInfo: deviceInfo || '',
            lastActive: Date.now()
        });

        if (user) {
            res.status(201).json({
                _id: user.id, name: user.name, email: user.email,
                token: generateToken(user._id),
                sessionId: sessionId
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// LOGIN — single device check
// ============================================================
const loginUser = async (req, res) => {
    const { email, password, deviceName, deviceInfo } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Incorrect email or password' });
        }

        const now = Date.now();
        const sessionAlive = user.activeSession && (now - user.lastActive < SESSION_TIMEOUT);

        if (sessionAlive) {
            return res.status(409).json({
                message: 'Account already logged in on another device',
                deviceActive: true,
                activeDeviceName: user.activeDeviceName || 'Unknown Device',
                activeDeviceInfo: user.activeDeviceInfo || '',
                lastActive: user.lastActive
            });
        }

        // Fresh session
        const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 12);
        user.activeSession = sessionId;
        user.activeDeviceName = deviceName || 'Unknown Device';
        user.activeDeviceInfo = deviceInfo || '';
        user.lastActive = Date.now();
        await user.save();

        res.json({
            _id: user.id, name: user.name, email: user.email,
            photoBase64: user.photoBase64, courses: user.courses,
            token: generateToken(user._id),
            sessionId: sessionId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// LOGOUT
// ============================================================
const logoutUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const currentSession = req.headers['x-session-id'];
        if (!currentSession || user.activeSession === currentSession) {
            user.activeSession = null;
            user.activeDeviceName = null;
            user.activeDeviceInfo = null;
            user.lastActive = 0;
            await user.save();
        }
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// HEARTBEAT — every 60s keep session alive
// ============================================================
const heartbeat = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const currentSession = req.headers['x-session-id'];
        if (user.activeSession && currentSession !== user.activeSession) {
            return res.status(401).json({
                message: 'Session invalidated — logged in from another device',
                sessionConflict: true
            });
        }

        user.lastActive = Date.now();
        await user.save();
        res.json({ ok: true, lastActive: user.lastActive });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// GET PROFILE
// ============================================================
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// UPDATE PROFILE
// ============================================================
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            user.name = req.body.name || user.name;
            user.photoBase64 = req.body.photoBase64 || user.photoBase64;
            const updatedUser = await user.save();
            res.json({ _id: updatedUser._id, name: updatedUser.name, photoBase64: updatedUser.photoBase64 });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// CHANGE PASSWORD
// ============================================================
const changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    try {
        const user = await User.findById(req.user._id);
        if (user && (await bcrypt.compare(oldPassword, user.password))) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
            await user.save();
            res.json({ message: 'Password updated successfully' });
        } else {
            res.status(401).json({ message: 'Current password is incorrect' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, logoutUser, heartbeat, getProfile, updateProfile, changePassword };