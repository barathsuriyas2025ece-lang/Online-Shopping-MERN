const express = require('express');
const {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelMyOrder,
    getAllOrders,
    updateOrderStatus,
    getSalesAnalytics
} = require('../controllers/orderController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const orderRouter = express.Router();

orderRouter.use(authenticate);
orderRouter.post('/', createOrder);
orderRouter.get('/mine', getMyOrders);
orderRouter.get('/admin/analytics', authorizeAdmin, getSalesAnalytics);
orderRouter.get('/admin/all', authorizeAdmin, getAllOrders);
orderRouter.patch('/admin/:id/status', authorizeAdmin, updateOrderStatus);
orderRouter.get('/:id', getOrderById);
orderRouter.patch('/:id/cancel', cancelMyOrder);

module.exports = orderRouter;
