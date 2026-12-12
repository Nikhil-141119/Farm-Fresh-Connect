const express = require('express');
const reviewController = require('../controllers/review.controller');
const { authUserMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/featured', reviewController.getFeaturedReviews);
router.get('/vegetable/:vegetableId', reviewController.getVegetableReviews);
router.post('/vegetable/:vegetableId', authUserMiddleware, reviewController.createReview);

module.exports = router;

