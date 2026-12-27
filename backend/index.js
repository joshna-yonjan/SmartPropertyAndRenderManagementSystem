const authRoutes = require("./routes/authRoutes");
const express = require("express");
const cors = require("cors");
const path = require("node:path");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "16kb" }));
app.use("/api/auth", (req, res, next) => {
  if (app.locals.requireDatabase && mongoose.connection.readyState !== 1) {
    return res.status(503).set("Retry-After", "30").json({ message: "Database temporarily unavailable" });
  }
  next();
}, authRoutes);
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
    return res.status(400).json({ message: "Invalid JSON or request too large" });
  }
  res.status(500).json({ message: "Unexpected server error" });
});

// Test backend and database connection
app.get("/", (req, res) => {
  res.json({
    message: "GharKhoj Backend is running",
    database:
      mongoose.connection.readyState === 1 ? "Connected" : "Not connected",
  });
});

if (require.main === module) {
  require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });
  const port = Number(process.env.PORT || 5001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("PORT must be an integer from 1 to 65535");
    process.exit(1);
  }
  if (!process.env.MONGO_URI?.trim()) {
    console.error("Missing MONGO_URI. Check backend/.env or the process environment.");
    process.exit(1);
  }
  if (Buffer.byteLength(process.env.JWT_SECRET?.trim() || "") < 32) {
    console.error("Configure JWT_SECRET with at least 32 random bytes");
    process.exit(1);
  }

  // Keep the health endpoint available during Atlas outages.
  app.locals.requireDatabase = true;
  app.listen(port, (error) => {
    if (error) {
      const reason = error.code === "EADDRINUSE" ? "already in use" :
        error.code === "EACCES" ? "permission denied" : "unable to listen";
      console.error("HTTP port " + port + ": " + reason);
      process.exit(1);
    }
    console.log("GharKhoj HTTP server listening on port " + port + ". Connecting to MongoDB...");
    connectDB();
  });
}

module.exports = app;
