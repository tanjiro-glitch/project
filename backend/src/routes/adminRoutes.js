const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Admin only routes
router.use(authMiddleware, requireRole('admin'));

router.get('/overview', adminController.getAdminOverview);
router.get('/farmers', adminController.getFarmersList);
router.put('/farmers/:userId/verification', adminController.updateFarmerVerification);
router.get('/complaints', adminController.getComplaints);
router.put('/complaints/:id/resolve', adminController.resolveComplaint);

module.exports = router;
