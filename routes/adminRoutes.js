const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Dashboard & Users
router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.get('/active-sessions', adminController.getActiveSessions); // 🔥 Ye add hua
router.post('/users/:id/force-logout', adminController.forceLogout); // 🔥 Ye add hua
router.delete('/users/:id', adminController.deleteUser);

// Content (Passages, Lessons, Objectives)
router.get('/content', adminController.getContent);
router.post('/content', adminController.addContent);
router.delete('/content/:id', adminController.deleteContent);

// Config (Social, Razorpay, Contact)
router.get('/config/:key', adminController.getConfig);
router.post('/config/:key', adminController.saveConfig);

// PYQ, Conjuncts & Special Objectives (Naye Routes)
router.get('/data/:type', adminController.getAdminContentByType);
router.post('/data', adminController.addAdminContent);
router.delete('/data/:id', adminController.deleteAdminContent);

module.exports = router;