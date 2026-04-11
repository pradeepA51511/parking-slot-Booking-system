import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Parking from './models/Parking.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/parking-system';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data for a fresh start
    await User.deleteMany({});
    await Parking.deleteMany({});
    console.log('Cleared existing data.');

    // 1. Create a demo owner
    let owner = await User.findOne({ email: 'owner@parking.com' });
    if (!owner) {
      const hashedPassword = await bcrypt.hash('Owner123!', 10);
      owner = await User.create({
        name: 'Demo Parking Owner',
        email: 'owner@parking.com',
        password: hashedPassword,
        phone: '+1 555-PARK-001',
        role: 'owner'
      });
      console.log('Created demo owner account.');
    }

    // 2. Sample Parking Slots
    const slots = [
      {
        owner: owner._id,
        name: 'SR University',
        address: 'Hanamkonda-Warangal Highway',
        location: 'Warangal, TS',
        type: 'building',
        totalSlots: 200,
        availableSlots: 45,
        pricePerHour2W: 10,
        pricePerHour4W: 20,
        pricePerDay: 150,
        contact: '+91 870 281 8333',
        image: 'https://lh3.googleusercontent.com/gps-cs-s/AHVAweoK_z52rxsky2XHax_HtuW0M4-XZC_3EjAYZa58Pa46OBg6HmSKWwpuAUJ-VbenYjU1p_7oZxEXeW_mDVfjMNfbixAcBYC20oE5OXmrWIMUmm8Uja9jcoT3iVjoeOF3fYo1P0s=w243-h406-n-k-no-nu'
      },
      {
        owner: owner._id,
        name: 'Phoenix Marketcity',
        address: 'LBS Marg, Kurla West',
        location: 'Mumbai, MH',
        type: 'mall',
        totalSlots: 500,
        availableSlots: 120,
        pricePerHour2W: 20,
        pricePerHour4W: 40,
        pricePerDay: 250,
        contact: '+91 22 6180 1100',
        image: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800'
      },
      {
        owner: owner._id,
        name: 'UB City Plaza',
        address: 'Vittal Mallya Road',
        location: 'Bengaluru, KA',
        type: 'building',
        totalSlots: 350,
        availableSlots: 45,
        pricePerHour2W: 30,
        pricePerHour4W: 60,
        pricePerDay: 400,
        contact: '+91 80 2271 1481',
        image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800'
      },
      {
        owner: owner._id,
        name: 'Select CITYWALK',
        address: 'Saket District Centre',
        location: 'New Delhi, DL',
        type: 'mall',
        totalSlots: 600,
        availableSlots: 85,
        pricePerHour2W: 25,
        pricePerHour4W: 50,
        pricePerDay: 350,
        contact: '+91 11 4211 4200',
        image: 'https://tse3.mm.bing.net/th/id/OIP.7kP3kSYzgwUQpI2YUBBRJAHaEJ?rs=1&pid=ImgDetMain&o=7&rm=3'
      },
      {
        owner: owner._id,
        name: 'DLF CyberHub',
        address: 'DLF Cyber City, Phase 2',
        location: 'Gurugram, HR',
        type: 'street',
        totalSlots: 200,
        availableSlots: 32,
        pricePerHour2W: 40,
        pricePerHour4W: 80,
        pricePerDay: 500,
        contact: '+91 124 433 3666',
        image: 'https://th.bing.com/th/id/OIP.Jm4uWNbN7C4NjlJGExtXGQHaFj?o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3'
      }
    ];

    // Remove existing slots with these names to avoid duplicates if re-running
    for (const slot of slots) {
      await Parking.deleteOne({ name: slot.name });
    }

    await Parking.insertMany(slots);
    console.log('Seeded 4 parking locations successfully!');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
