import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  parking: { type: mongoose.Schema.Types.ObjectId, ref: 'Parking', required: true },
  vehicleType: { type: String, enum: ['2W', '4W'], default: '4W' },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  startAt: { type: Date, default: Date.now },
  endAt: { type: Date },
  durationHours: { type: Number, default: 1 },
  totalPrice: { type: Number, default: 0 },
  actualPrice: { type: Number },
  paymentMethod: { type: String, enum: ['cash', 'online'] },
  createdAt: { type: Date, default: Date.now }
});

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
