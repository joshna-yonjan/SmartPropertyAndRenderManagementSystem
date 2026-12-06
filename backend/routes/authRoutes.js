const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");

const {
  authMiddleware,
  authorizeRoles,
} = require("../middlewares/authMiddlewares");

// Public routes
router.post("/register", register);
router.post("/login", login);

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
