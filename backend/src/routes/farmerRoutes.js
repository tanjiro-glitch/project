const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Farmer protected dashboard metrics
router.get('/dashboard-metrics', authMiddleware, requireRole('farmer', 'admin'), farmerController.getFarmerDashboardMetrics);

// Public farmer profile for consumers
router.get('/:id/public-profile', farmerController.getFarmerPublicProfile);

module.exports = router;
