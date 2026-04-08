// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const { processPayment, getPayments } = require('../controllers/paymentController');
const auth = require('../middleware/auth');

router.post('/process', auth, processPayment);
router.get('/my-payments', auth, getPayments);

module.exports = router;