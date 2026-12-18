const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

// Consumer & Farmer routes
router.post('/', authMiddleware, orderController.createOrder);
router.get('/my-orders', authMiddleware, orderController.getUserOrders);
router.get('/farmer-orders', authMiddleware, requireRole('farmer', 'admin'), orderController.getFarmerOrders);
router.put('/:id/status', authMiddleware, requireRole('farmer', 'admin'), orderController.updateOrderStatus);

// Order tracking (accessible with order number or authenticated)
router.get('/track/:identifier', orderController.getOrderTracking);

module.exports = router;
