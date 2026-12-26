import express from 'express';
import protect from '../middleware/auth.js';
import Booking from '../models/Booking.js';
import Parking from '../models/Parking.js';
import { createBookingHandlers } from '../handlers/booking.js';

const router = express.Router();
const handlers = createBookingHandlers({ Booking, Parking });
router.post('/', protect, handlers.create);
router.get('/me', protect, handlers.mine);
router.post('/:id/vacate', protect, handlers.vacate);
export default router;
