import express from 'express';
import protect from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import Parking from '../models/Parking.js';

const router = express.Router();

router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customers can book parking' });
  }

  const { parkingId, durationHours = 1 } = req.body;
  const parking = await Parking.findById(parkingId);
  if (!parking) {
    return res.status(404).json({ message: 'Parking spot not found' });
  }

  if (parking.availableSlots < 1) {
    return res.status(400).json({ message: 'No available slots' });
  }

  parking.availableSlots -= 1;
  await parking.save();

  const totalPrice = durationHours * parking.pricePerHour;
  const booking = await Booking.create({
    customer: req.user._id,
    parking: parking._id,
    durationHours,
    totalPrice
  });

  res.status(201).json({ booking, message: 'Booking created successfully' });
});

router.get('/me', protect, async (req, res) => {
  const bookings = await Booking.find({ customer: req.user._id })
    .populate('parking')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

export default router;
