const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth');
const userMiddleware = authMiddleware('user');

const stripeController = require('../controllers/stripe');

router.post('/create-customer', userMiddleware, stripeController.createCustomer);
router.post('/pay-invoice', userMiddleware, stripeController.payInvoice);
router.put('/update-customer', userMiddleware, stripeController.updateCustomer);
router.get('/force-payment', stripeController.forcePayments);
router.get('/source', userMiddleware, stripeController.getAccountSourceInfos);
router.delete('/source', userMiddleware, stripeController.deleteAccountSource);

module.exports = router;

