import mongoose from 'mongoose';

const parkingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  type: { type: String, enum: ['mall', 'building', 'street', 'garage'], default: 'garage' },
  totalSlots: { type: Number, required: true, min: 1 },
  availableSlots: { type: Number, required: true, min: 0 },
  pricePerHour2W: { type: Number, required: true, min: 0 },
  pricePerHour4W: { type: Number, required: true, min: 0 },
  pricePerDay: { type: Number, required: true, min: 0 },
  contact: { type: String, trim: true },
  image: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const Parking = mongoose.model('Parking', parkingSchema);
export default Parking;
