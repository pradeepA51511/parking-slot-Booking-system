// controllers/ownerController.js
const Parking = require("../models/Parking");

exports.createParking = async (req, res) => {
  const { name, location, address, type, totalSlots, pricePerHour, pricePerDay, contact } = req.body;
  const ownerId = req.user.id;

  if (!name || !location || !address || !totalSlots) {
    return res.status(400).json({ message: "Required fields: name, location, address, totalSlots" });
  }

  try {
    const parking = await Parking.create({
      ownerId,
      name,
      location,
      address,
      type,
      totalSlots,
      availableSlots: totalSlots,
      pricePerHour: pricePerHour || 0,
      pricePerDay: pricePerDay || 0,
      contact
    });

    res.json({ message: "Parking location created", parking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyParkings = async (req, res) => {
  const ownerId = req.user.id;

  try {
    const parkings = await Parking.find({ ownerId });
    res.json(parkings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateParking = async (req, res) => {
  const { parkingId } = req.params;
  const { name, location, address, totalSlots, pricePerHour, pricePerDay, type, contact } = req.body;
  const ownerId = req.user.id;

  try {
    const parking = await Parking.findOne({ _id: parkingId, ownerId });
    if (!parking) {
      return res.status(404).json({ message: "Parking not found or not your parking" });
    }

    if (name) parking.name = name;
    if (location) parking.location = location;
    if (address) parking.address = address;
    if (type) parking.type = type;
    if (totalSlots) parking.totalSlots = totalSlots;
    if (pricePerHour !== undefined) parking.pricePerHour = pricePerHour;
    if (pricePerDay !== undefined) parking.pricePerDay = pricePerDay;
    if (contact) parking.contact = contact;

    await parking.save();
    res.json({ message: "Parking updated", parking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getParkingStats = async (req, res) => {
  const { parkingId } = req.params;
  const ownerId = req.user.id;

  try {
    const parking = await Parking.findOne({ _id: parkingId, ownerId });
    if (!parking) {
      return res.status(404).json({ message: "Parking not found" });
    }

    const stats = {
      totalSlots: parking.totalSlots,
      availableSlots: parking.availableSlots,
      bookedSlots: parking.totalSlots - parking.availableSlots,
      occupancyRate: ((parking.totalSlots - parking.availableSlots) / parking.totalSlots * 100).toFixed(2)
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
