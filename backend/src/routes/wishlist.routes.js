const express = require('express');
const wishlistController = require('../controllers/wishlist.controller');
const { authUserMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authUserMiddleware, wishlistController.getWishlist);
router.post('/toggle', authUserMiddleware, wishlistController.toggleWishlist);
router.delete('/:id', authUserMiddleware, wishlistController.removeFromWishlist);

module.exports = router;

