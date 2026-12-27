const jwt = require("jsonwebtoken");
const User = require("../models/User");

const authMiddleware = async (req, res, next) => {
  const match = /^Bearer +([^\s]+)$/i.exec(req.get("authorization") || "");
  if (!match) {
    return res.status(401).json({ message: "Bearer token required" });
  }

  let claims;
  try {
    claims = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
    const message = error instanceof jwt.TokenExpiredError ? "Token expired" : "Invalid token";
    return res.status(401).json({ message });
  }
  if (!Number.isFinite(claims?.exp) || typeof claims.id !== "string" ||
      !/^[a-f0-9]{24}$/i.test(claims.id)) {
    return res.status(401).json({ message: "Invalid token" });
  }

  // Load current permissions on every request, including after a role change.
  const user = await User.findById(claims.id);
  if (!user) return res.status(401).json({ message: "Invalid token" });
  if (user.status !== "active") {
    return res.status(403).json({ message: "Account unavailable" });
  }
  req.user = user;
  next();
};

// Role-Based Access Control
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
};

module.exports = {
  authMiddleware,
  authorizeRoles,
};
