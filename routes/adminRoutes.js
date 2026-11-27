const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.delete('/users/:id', adminController.deleteUser);
router.get('/content', adminController.getContent);
router.post('/content', adminController.addContent);
router.delete('/content/:id', adminController.deleteContent);
router.get('/config/:key', adminController.getConfig);
router.post('/config/:key', adminController.saveConfig);

module.exports = router;