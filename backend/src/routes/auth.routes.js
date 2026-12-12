const express = require('express');
const authController = require('../controllers/auth.controller');
const { authAnyMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

// User auth
router.post('/user/register', authController.registerUser);
router.post('/user/login', authController.loginUser);
router.post('/user/logout', authController.logoutUser);

// Farmer auth
router.post('/farmer/register', authController.registerFarmer);
router.post('/farmer/login', authController.loginFarmer);
router.post('/farmer/logout', authController.logoutFarmer);

// Session check & Profile
router.get('/me', authAnyMiddleware, authController.getMe);
router.put('/profile', authAnyMiddleware, authController.updateProfile);

module.exports = router;