import express from 'express';
import protect from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import Parking from '../models/Parking.js';

const router = express.Router();

router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customers can book parking' });
  }

  const { parkingId, vehicleType = '4W', durationHours = 1 } = req.body;
  const parking = await Parking.findById(parkingId);
  if (!parking) {
    return res.status(404).json({ message: 'Parking spot not found' });
  }

  if (parking.availableSlots < 1) {
    return res.status(400).json({ message: 'No available slots' });
  }

  parking.availableSlots -= 1;
  await parking.save();

  const hourlyRate = vehicleType === '2W' ? parking.pricePerHour2W : parking.pricePerHour4W;
  const totalPrice = durationHours * hourlyRate;

  const booking = await Booking.create({
    customer: req.user._id,
    parking: parking._id,
    vehicleType,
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

router.post('/:id/vacate', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('parking');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    if (booking.status !== 'active') {
      return res.status(400).json({ message: 'Booking is already closed' });
    }

    if (!booking.parking) {
      return res.status(400).json({ message: 'Parking slot no longer exists.' });
    }

    const { paymentMethod = 'cash' } = req.body;
    const now = new Date();
    const diffMs = now - new Date(booking.startAt);
    const diffHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60))); // Minimum 1 hour charge
    
    const hourlyRate = booking.vehicleType === '2W' ? booking.parking.pricePerHour2W : booking.parking.pricePerHour4W;
    const actualPrice = diffHours * hourlyRate;

    booking.status = 'completed';
    booking.endAt = now;
    booking.actualPrice = actualPrice;
    booking.paymentMethod = paymentMethod;
    await booking.save();

    // Release parking slot
    const parking = await Parking.findById(booking.parking._id);
    if (parking) {
      parking.availableSlots = Math.min(parking.totalSlots, parking.availableSlots + 1);
      await parking.save();
    }

    res.json({ booking, message: 'Vacated successfully' });
  } catch (error) {
    console.error('Error vacating booking:', error);
    res.status(500).json({ message: 'Internal server error while vacating' });
  }
});

export default router;
