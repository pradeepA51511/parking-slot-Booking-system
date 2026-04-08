// routes/booking.js
const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Parking = require('../models/Parking');
const auth = require('../middleware/auth');

// POST /api/booking/book
router.post('/book', auth, async (req, res) => {
    try {
        const { parkingId } = req.body;
        const userId = req.user.id;

        // Find the parking slot
        const parking = await Parking.findById(parkingId);
        if (!parking) return res.status(404).json({ message: "Parking not found" });

        // Check if slots are available
        if (parking.availableSlots <= 0) {
            return res.status(400).json({ message: "No slots available" });
        }

        // Create booking
        const newBooking = await Booking.create({ userId, parkingId, status: 'booked' });

        // Update available slots
        parking.availableSlots -= 1;
        await parking.save();

        res.json({ message: "Slot booked successfully", booking: newBooking });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/booking/my-bookings
router.get('/my-bookings', auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const bookings = await Booking.find({ userId }).populate('parkingId');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/booking/cancel/:id
router.delete('/cancel/:id', auth, async (req, res) => {
    try {
        const bookingId = req.params.id;
        const userId = req.user.id;

        const booking = await Booking.findOneAndDelete({ _id: bookingId, userId });
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        // Restore slot
        const parking = await Parking.findById(booking.parkingId);
        if (parking) {
            parking.availableSlots += 1;
            await parking.save();
        }

        res.json({ message: 'Booking cancelled' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;