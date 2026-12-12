const express = require('express');
const router = express.Router();
const { authAdminMiddleware } = require('../middlewares/auth.middleware');
const {
    getDashboardStats,
    getAllUsers,
    getUserById,
    updateUserStatus,
    deleteUser,
    getAllFarmers,
    updateFarmerVerification,
    deleteFarmer,
    getAllOrders,
    updateAnyOrderStatus,
    getAllProduce,
    deleteProduce,
    getAllReviews,
    deleteReview,
    getAllSupportTickets,
    updateTicketStatus,
    addAdminReply,
    getPlatformRevenue,
    createAdminUser
} = require('../controllers/admin.controller');

// All routes require admin auth
router.use(authAdminMiddleware);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Users
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

// Farmers
router.get('/farmers', getAllFarmers);
router.patch('/farmers/:id/verify', updateFarmerVerification);
router.delete('/farmers/:id', deleteFarmer);

// Orders
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateAnyOrderStatus);

// Produce
router.get('/produce', getAllProduce);
router.delete('/produce/:id', deleteProduce);

// Reviews
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

// Support
router.get('/support', getAllSupportTickets);
router.patch('/support/:ticketId/status', updateTicketStatus);
router.post('/support/:ticketId/reply', addAdminReply);

// Revenue Analytics
router.get('/revenue', getPlatformRevenue);

// Create admin (super-admin)
router.post('/create-admin', createAdminUser);

module.exports = router;

