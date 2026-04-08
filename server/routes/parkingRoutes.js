const express = require("express");
const router = express.Router();
const Parking = require("../models/Parking");

router.get("/", async (req, res) => {
  try {
    const parkings = await Parking.find().populate('ownerId', 'name phone');
    res.json(parkings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/by-type/:type", async (req, res) => {
  try {
    const parkings = await Parking.find({ type: req.params.type }).populate('ownerId', 'name phone');
    res.json(parkings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.id).populate('ownerId', 'name phone email address');
    if (!parking) return res.status(404).json({ message: "Parking not found" });
    res.json(parking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
