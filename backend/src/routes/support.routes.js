const express = require('express');
const supportController = require('../controllers/support.controller');
const { optionalAuthMiddleware } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/faqs', supportController.getFAQs);
router.post('/tickets', optionalAuthMiddleware, supportController.createTicket);
router.get('/my-tickets', optionalAuthMiddleware, supportController.getMyTickets);
router.get('/tickets/:ticketId', optionalAuthMiddleware, supportController.getTicketById);
router.post('/tickets/:ticketId/reply', optionalAuthMiddleware, supportController.addReply);

module.exports = router;

