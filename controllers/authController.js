const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Register
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ name, email, password: hashedPassword });
        if (user) {
            res.status(201).json({
                _id: user.id, name: user.name, email: user.email,
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Login
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (user && (await bcrypt.compare(password, user.password))) {
            
            // Single Device Login Check (Optional logic)
            if (user.activeSession && (Date.now() - user.lastActive < 5 * 60000)) {
                const currentSession = req.headers['x-device-session'];
                if (currentSession && currentSession !== user.activeSession) {
                    return res.status(403).json({ 
                        message: 'Already logged in on another device', 
                        deviceActive: true 
                    });
                }
            }

            user.activeSession = Date.now().toString();
            user.lastActive = Date.now();
            await user.save();

            res.json({
                _id: user.id, name: user.name, email: user.email,
                photoBase64: user.photoBase64, courses: user.courses,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Incorrect email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Profile
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Profile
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

// Change Password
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

module.exports = { registerUser, loginUser, getProfile, updateProfile, changePassword };