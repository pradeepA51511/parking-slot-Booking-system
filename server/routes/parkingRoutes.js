const express = require("express");
const router = express.Router();
const Parking = require("../models/Parking");

router.get("/", async (req, res) => {
  try {
    const parkings = await Parking.find();
    res.json(parkings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, location, totalSlots } = req.body;
    const parking = await Parking.create({ name, location, totalSlots, availableSlots: totalSlots });
    res.json(parking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;