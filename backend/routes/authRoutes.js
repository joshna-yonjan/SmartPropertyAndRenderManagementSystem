const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");
const { register, login, profile } = require("../controllers/authController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middlewares/authMiddlewares");

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Try again later." },
});

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Public routes
router.post("/register", register);
router.post("/login", loginLimit, login);
router.get("/me", authMiddleware, profile);

// Tenant protected route
router.get("/tenant", authMiddleware, authorizeRoles("tenant"), (req, res) => {
  res.json({
    message: "Welcome to Tenant Dashboard",
  });
});

// Owner protected route
router.get("/owner", authMiddleware, authorizeRoles("owner"), (req, res) => {
  res.json({
    message: "Welcome to Owner Dashboard",
  });
});

// Admin protected route
router.get("/admin", authMiddleware, authorizeRoles("admin"), (req, res) => {
  res.json({
    message: "Welcome to Admin Dashboard",
  });
});

module.exports = router;
