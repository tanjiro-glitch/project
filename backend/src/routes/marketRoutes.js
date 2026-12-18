const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');

// Transparency, Calculator, and Price Recommendation
router.get('/transparency', marketController.getPriceTransparencyData);
router.post('/calculate-earnings', marketController.calculateFarmerEarnings);
router.get('/recommend-price', marketController.getPriceRecommendation);

module.exports = router;
