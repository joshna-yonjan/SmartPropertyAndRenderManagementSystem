const authRoutes = require("./routes/authRoutes");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use(express.urlencoded({ extended: true }));

// Test backend and database connection
app.get("/", (req, res) => {
  res.json({
    message: "GharKhoj Backend is running",
    database:
      mongoose.connection.readyState === 1 ? "Connected" : "Not connected",
  });
});

// Server port
const PORT = process.env.PORT || 5001;

// Connect MongoDB and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`GharKhoj server running on port ${PORT}`);
  });
});
