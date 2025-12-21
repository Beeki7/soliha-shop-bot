const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authenticateToken = require('../middleware/auth');

// Cart endpoints (public - uses Telegram ID for authentication)
router.get('/:telegramId', cartController.getCart);
router.post('/:telegramId/add', cartController.addToCart);
router.put('/:telegramId/item/:itemIndex', cartController.updateCartItem);
router.delete('/:telegramId/item/:itemIndex', cartController.removeFromCart);
router.delete('/:telegramId', cartController.clearCart);

// Order endpoints
router.post('/:telegramId/order', cartController.createOrder);
router.get('/orders/:telegramId', cartController.getUserOrders);
router.get('/order/:orderNumber', cartController.getOrder);

// Admin endpoints (protected)
router.put('/order/:orderNumber/confirm', authenticateToken, cartController.confirmOrder);
router.put('/order/:orderNumber/status', authenticateToken, cartController.updateOrderStatus);
router.put('/order/:orderNumber/expire', authenticateToken, cartController.expireReservation);
router.get('/admin/orders', authenticateToken, cartController.getAllOrders);

// Cron/Background job endpoint - expire all old reservations
router.post('/admin/expire-reservations', cartController.expireAllReservations);

module.exports = router;
