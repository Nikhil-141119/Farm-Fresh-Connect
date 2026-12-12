const express = require('express');
const vegetableController = require('../controllers/vegetable.controller');
const { authFarmerMiddleware } = require('../middlewares/auth.middleware');
const multer = require('multer');

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    }
});

// Category stats (must be before /:id)
router.get('/categories', vegetableController.getCategories);

// Farmer's personal produce (must be before /:id)
router.get('/farmer/my-produce', authFarmerMiddleware, vegetableController.getFarmerProduce);

// Public / Consumer produce browsing
router.get('/', vegetableController.getVegetables);
router.get('/:id', vegetableController.getVegetableById);

// Farmer management routes
router.post('/', authFarmerMiddleware, upload.single('image'), vegetableController.createVegetable);
router.put('/:id', authFarmerMiddleware, upload.single('image'), vegetableController.updateVegetable);
router.delete('/:id', authFarmerMiddleware, vegetableController.deleteVegetable);

module.exports = router;