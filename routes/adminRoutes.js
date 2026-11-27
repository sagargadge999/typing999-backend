const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// ============================================================
// DASHBOARD
// ============================================================
router.get('/stats', adminController.getStats);

// ============================================================
// USERS
// ============================================================
router.get('/users', adminController.getUsers);
router.post('/users', adminController.createUser);
router.delete('/users/:id', adminController.deleteUser);
router.post('/users/:id/force-logout', adminController.forceLogout);

// ============================================================
// ACTIVE SESSIONS
// ============================================================
router.get('/active-sessions', adminController.getActiveSessions);

// ============================================================
// SUBSCRIPTIONS
// ============================================================
router.get('/subscriptions', adminController.getAllSubscriptions);
router.post('/user-access/:id/manual', adminController.manualUserAccess);
router.post('/user-access/:id/clear', adminController.clearUserAccess);

// ============================================================
// CONTENT (Passages / Lessons / Objective)
// ============================================================
router.get('/content', adminController.getContent);
router.post('/content', adminController.addContent);
router.put('/content/:id', adminController.updateContent);
router.delete('/content/:id', adminController.deleteContent);

// ============================================================
// CONFIG (social, contact, promotions, payment, etc.)
// ============================================================
router.get('/config/:key', adminController.getConfig);
router.post('/config/:key', adminController.saveConfig);

// ============================================================
// PAYMENT REQUESTS (Income / History)
// ============================================================
router.get('/payment-requests', adminController.getPaymentRequests);
router.delete('/payment-requests/:id', adminController.deletePayment);

// ============================================================
// PYQ (Previous Year Questions) — Config me store
// ============================================================
router.get('/pyq/sub-exams', adminController.getPyqSubExams);
router.post('/pyq/sub-exams', adminController.savePyqSubExams);
router.get('/pyq/questions', adminController.getPyqQuestions);
router.post('/pyq/questions', adminController.savePyqQuestions);

// ============================================================
// MARATHI CONJUNCTS
// ============================================================
router.get('/conjuncts', adminController.getConjuncts);
router.post('/conjuncts', adminController.saveConjuncts);

// ============================================================
// SPECIAL OBJECTIVES
// ============================================================
router.get('/special-objectives', adminController.getSpecialObjectives);
router.post('/special-objectives', adminController.saveSpecialObjectives);

module.exports = router;