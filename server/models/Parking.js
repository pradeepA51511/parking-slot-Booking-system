// models/Parking.js
const mongoose = require('mongoose');

const parkingSchema = new mongoose.Schema({
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    location: { type: String, required: true },
    address: { type: String, required: true },
    type: { type: String, enum: ['mall', 'shop', 'building', 'street', 'other'], default: 'other' },
    totalSlots: { type: Number, required: true },
    availableSlots: { type: Number, required: true },
    pricePerHour: { type: Number, required: true, default: 0 },
    pricePerDay: { type: Number, required: true, default: 0 },
    contact: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Parking', parkingSchema);