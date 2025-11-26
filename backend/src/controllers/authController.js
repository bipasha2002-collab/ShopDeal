import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import { ApiError } from '../utils/errorHandler.js';
import { generateToken } from '../middleware/authMiddleware.js';

export const register = async (req, res, next) => {
  try {
    console.log("📥 Incoming Register Body:", req.body);

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      console.log("❌ Missing fields:", req.body);
      return next(new ApiError(400, "All fields are required"));
    }

    const exists = await User.findOne({ email });
    if (exists) {
      console.log("❌ Email already exists");
      return next(new ApiError(400, "Email already registered"));
    }

    console.log("🔑 Hashing password...");
    const hashed = await bcrypt.hash(password, 10);

    console.log("📝 Creating user...");
    const user = await User.create({
      name,
      email,
      password: hashed,
    });

    console.log("🔐 Generating Token...");
    const token = generateToken(user._id);

    return res.json({
      message: "Registration successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });

  } catch (err) {
    console.error("🔥 ACTUAL REGISTER ERROR:", err);
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    console.log("📥 Incoming Login Body:", req.body);

    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ApiError(400, "Email and password required"));
    }

    const user = await User.findOne({ email });
    if (!user) return next(new ApiError(400, "Invalid credentials"));

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return next(new ApiError(400, "Invalid credentials"));

    const token = generateToken(user._id);

    res.json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("🔥 ACTUAL LOGIN ERROR:", err);
    next(err);
  }
};

export const me = async (req, res) => {
  res.json({ user: req.user });
};

export const logout = async (req, res) => {
  res.json({ message: "Logout success" });
};

export const updateProfile = async (req, res, next) => {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });

    res.json({ user });
  } catch (err) {
    console.error("🔥 UPDATE PROFILE ERROR:", err);
    next(err);
  }
};
