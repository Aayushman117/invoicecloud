const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createCheckoutSession } = require('../controllers/paymentController');

router.post('/checkout/:receiptId', auth, createCheckoutSession);

module.exports = router;
