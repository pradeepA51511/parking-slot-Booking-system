exports.bookParking = (req, res) => {
  const { parkingId } = req.body || {};

  if (!parkingId) {
    return res.status(400).json({ message: "Parking ID required" });
  }

  res.json({
    message: "Booking successful",
    parkingId
  });
};