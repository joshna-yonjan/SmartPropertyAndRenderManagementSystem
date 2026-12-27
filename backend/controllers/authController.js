const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function publicUser({ _id, name, email, role }) {
  return { id: _id, name, email, role };
}

function normalizeEmail(value) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null;
}

exports.register = async (req, res) => {
  const { name, password, role = "tenant" } = req.body || {};
  const email = normalizeEmail(req.body?.email);
  if (!email || typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof password !== "string" || password.trim().length < 8 || bcrypt.truncates(password) ||
      typeof role !== "string") {
    return res.status(400).json({ message: "Provide a name, valid email and password (8+ characters, up to 72 bytes)" });
  }
  if (!["tenant", "owner"].includes(role)) {
    return res.status(403).json({ message: "Registration role not permitted" });
  }

  const duplicate = () => res.status(409).json({ message: "Email already registered" });
  if (await User.exists({ email })) return duplicate();
  try {
    const user = await User.create({
      name: name.trim(), email, password: await bcrypt.hash(password, 12), role,
    });
    return res.status(201).json({ message: "Registration successful", user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return duplicate();
    throw error;
  }
};

exports.login = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== "string" || !password || bcrypt.truncates(password)) {
    return res.status(400).json({ message: "Provide a valid email and password" });
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  if (user.status !== "active") {
    return res.status(403).json({ message: "Account unavailable" });
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    algorithm: "HS256", expiresIn: "1d",
  });
  res.json({ message: "Login successful", token, user: publicUser(user) });
};

exports.profile = (req, res) => res.json({ user: publicUser(req.user) });
