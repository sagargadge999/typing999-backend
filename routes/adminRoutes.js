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
router.post('/users', adminController.createUser);                          // NEW
router.delete('/users/:id', adminController.deleteUser);
router.post('/users/:id/force-logout', adminController.forceLogout);        // NEW

// ============================================================
// ACTIVE SESSIONS
// ============================================================
router.get('/active-sessions', adminController.getActiveSessions);

// ============================================================
// SUBSCRIPTIONS
// ============================================================
router.get('/subscriptions', adminController.getAllSubscriptions);           // NEW
router.post('/user-access/:id/manual', adminController.manualUserAccess);
router.post('/user-access/:id/clear', adminController.clearUserAccess);      // NEW

// ============================================================
// CONTENT (Passages / Lessons / Objective)
// ============================================================
router.get('/content', adminController.getContent);
router.post('/content', adminController.addContent);
router.put('/content/:id', adminController.updateContent);                   // NEW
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
router.delete('/payment-requests/:id', adminController.deletePayment);       // NEW

// ============================================================
// PYQ (Previous Year Questions) — Config me store
// ============================================================
router.get('/pyq/sub-exams', adminController.getPyqSubExams);                // NEW
router.post('/pyq/sub-exams', adminController.savePyqSubExams);              // NEW
router.get('/pyq/questions', adminController.getPyqQuestions);               // NEW
router.post('/pyq/questions', adminController.savePyqQuestions);             // NEW

// ============================================================
// MARATHI CONJUNCTS
// ============================================================
router.get('/conjuncts', adminController.getConjuncts);                      // NEW
router.post('/conjuncts', adminController.saveConjuncts);                    // NEW

// ============================================================
// SPECIAL OBJECTIVES
// ============================================================
router.get('/special-objectives', adminController.getSpecialObjectives);     // NEW
router.post('/special-objectives', adminController.saveSpecialObjectives);   // NEW

module.exports = router;