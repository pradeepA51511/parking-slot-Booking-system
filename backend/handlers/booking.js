// Dependencies are injected so authorization and validation can be tested offline.
export function createBookingHandlers({ Booking, Parking }) {
  return {
    create: async (req, res, next) => {
      try {
        if (req.user.role !== 'customer') return res.status(403).json({ message: 'Only customers can book parking' });
        const { parkingId, vehicleType = '4W', durationHours = 1 } = req.body;
        if (typeof parkingId !== 'string' || !/^[a-f0-9]{24}$/i.test(parkingId)) {
          return res.status(400).json({ message: 'A valid parkingId is required' });
        }
        if (!['2W', '4W'].includes(vehicleType) || !Number.isFinite(durationHours) || durationHours <= 0) {
          return res.status(400).json({ message: 'Use vehicleType 2W or 4W and a positive numeric durationHours' });
        }
        const parking = await Parking.findById(parkingId);
        if (!parking) return res.status(404).json({ message: 'Parking spot not found' });
        if (parking.availableSlots < 1) return res.status(400).json({ message: 'No available slots' });
        parking.availableSlots -= 1;
        await parking.save();
        const hourlyRate = vehicleType === '2W' ? parking.pricePerHour2W : parking.pricePerHour4W;
        const booking = await Booking.create({ customer: req.user._id, parking: parking._id,
          vehicleType, durationHours, totalPrice: durationHours * hourlyRate });
        return res.status(201).json({ booking, message: 'Booking created successfully' });
      } catch (error) { next(error); }
    },
    mine: async (req, res, next) => {
      try {
        const bookings = await Booking.find({ customer: req.user._id }).populate('parking').sort({ createdAt: -1 });
        return res.json(bookings);
      } catch (error) { next(error); }
    },
    vacate: async (req, res, next) => {
      try {
        if (typeof req.params.id !== 'string' || !/^[a-f0-9]{24}$/i.test(req.params.id)) {
          return res.status(400).json({ message: 'A valid booking ID is required' });
        }
        const { paymentMethod = 'cash' } = req.body;
        if (!['cash', 'online'].includes(paymentMethod)) return res.status(400).json({ message: 'Invalid payment method' });
        const booking = await Booking.findById(req.params.id).populate('parking');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (String(booking.customer) !== String(req.user._id)) {
          return res.status(403).json({ message: 'You can only vacate your own booking' });
        }
        if (booking.status !== 'active') return res.status(400).json({ message: 'Booking is already closed' });
        if (!booking.parking) return res.status(400).json({ message: 'Parking slot no longer exists' });
        const now = new Date();
        const hours = Math.max(1, Math.ceil((now - new Date(booking.startAt)) / 3600000));
        const rate = booking.vehicleType === '2W' ? booking.parking.pricePerHour2W : booking.parking.pricePerHour4W;
        booking.status = 'completed';
        booking.endAt = now;
        booking.actualPrice = hours * rate;
        booking.paymentMethod = paymentMethod;
        await booking.save();
        const parking = await Parking.findById(booking.parking._id);
        if (parking) {
          parking.availableSlots = Math.min(parking.totalSlots, parking.availableSlots + 1);
          await parking.save();
        }
        return res.json({ booking, message: 'Vacated successfully' });
      } catch (error) { next(error); }
    },
  };
}
