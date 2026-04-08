// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRouter = require('./routes/authRoutes');
const bookingRouter = require('./routes/bookingRoutes');
const parkingRouter = require('./routes/parkingRoutes');
const paymentRouter = require('./routes/paymentRoutes');
const ownerRouter = require('./routes/ownerRoutes');

const app = express();
const PORT = 3000;

// Middleware to parse JSON
app.use(express.json());
app.use(cors());

// Serve static files from client
app.use(express.static('../client'));

// Connect to MongoDB
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/parking-system';
mongoose.connect(mongoURI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB connection error:", err));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/booking', bookingRouter);
app.use('/api/parking', parkingRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/owner', ownerRouter);

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});