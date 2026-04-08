// routes/ownerRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const roleAuth = require("../middleware/roleAuth");
const { createParking, getMyParkings, updateParking, getParkingStats } = require("../controllers/ownerController");

// All owner routes require authentication and owner role
router.post("/parking/create", auth, roleAuth("owner"), createParking);
router.get("/parkings", auth, roleAuth("owner"), getMyParkings);
router.put("/parking/update/:parkingId", auth, roleAuth("owner"), updateParking);
router.get("/parking/stats/:parkingId", auth, roleAuth("owner"), getParkingStats);

module.exports = router;
