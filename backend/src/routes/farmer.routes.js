const express = require('express');
const farmerController = require('../controllers/farmer.controller');

const router = express.Router();

router.get('/', farmerController.getFarmers);
router.get('/:id', farmerController.getFarmerById);

module.exports = router;
