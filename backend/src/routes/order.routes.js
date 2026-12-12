const express = require('express');
const orderController = require('../controllers/order.controller');
const { authUserMiddleware, authFarmerMiddleware, authAnyMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

// Consumer order placement & history
router.post('/', authUserMiddleware, orderController.createOrder);
router.get('/my-orders', authUserMiddleware, orderController.getMyOrders);

// Farmer received orders & status update
router.get('/farmer-orders', authFarmerMiddleware, orderController.getFarmerOrders);
router.patch('/:id/status', authFarmerMiddleware, orderController.updateOrderStatus);

// Order Tracking & Invoicing (User or Farmer involved)
router.get('/:id/invoice', authAnyMiddleware, orderController.getOrderInvoice);
router.get('/:id/track', authAnyMiddleware, orderController.getOrderTracking);

// Order details (User or Farmer involved)
router.get('/:id', authAnyMiddleware, orderController.getOrderById);

module.exports = router;
