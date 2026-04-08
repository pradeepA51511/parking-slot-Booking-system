// controllers/paymentController.js
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

exports.processPayment = async (req, res) => {
    try {
        const { bookingId, amount } = req.body;
        const userId = req.user.id;

        // Verify booking belongs to user
        const booking = await Booking.findOne({ _id: bookingId, userId });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Create payment
        const payment = await Payment.create({ bookingId, userId, amount, status: 'completed' });

        res.json({ message: 'Payment processed', payment });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const userId = req.user.id;
        const payments = await Payment.find({ userId }).populate('bookingId');
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};