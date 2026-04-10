import express from 'express';
import protect from '../middleware/auth.js';
import Parking from '../models/Parking.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const parkings = await Parking.find().sort({ createdAt: -1 });
  res.json(parkings);
});

router.get('/owner', protect, async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Access denied' });
  }

  const parkings = await Parking.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(parkings);
});

router.post('/', protect, async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ message: 'Only owners can add parking' });
  }

  const { name, address, location, type, totalSlots, pricePerHour2W, pricePerHour4W, pricePerDay, contact, image } = req.body;
  if (!name || !address || !location || !totalSlots || (!pricePerHour2W && !pricePerHour4W) || !pricePerDay) {
    return res.status(400).json({ message: 'All fields are required including at least one price' });
  }

  const parking = await Parking.create({
    owner: req.user._id,
    name,
    address,
    location,
    type,
    totalSlots,
    availableSlots: totalSlots,
    pricePerHour2W,
    pricePerHour4W,
    pricePerDay,
    contact,
    image
  });

  res.status(201).json(parking);
});

export default router;
