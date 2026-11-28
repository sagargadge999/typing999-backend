const express = require('express');
const router = express.Router();
const {
    registerUser, loginUser, logoutUser, heartbeat,
    getProfile, updateProfile, changePassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', protect, logoutUser);
router.post('/heartbeat', protect, heartbeat);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/change-password', protect, changePassword);

module.exports = router;