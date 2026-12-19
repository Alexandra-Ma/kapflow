const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth');
const userMiddleware = authMiddleware('user');

const subscriptionController = require('../controllers/subscription');

router.post('/subscribe/:id', userMiddleware, subscriptionController.subscribe);
router.post('/unsubscribe', userMiddleware, subscriptionController.unsubscribe);

module.exports = router;