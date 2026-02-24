// routes/auth.js
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const { generateAccessToken, generateRefreshToken } = require("../utils/token");

const authenticate=require('../middlewares/authenticate')
const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      email,
      password: hashedPassword,
    });

    res.status(201).json({ message: "User registered" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // 🔐 SAVE refresh token in DB
    user.refreshToken = refreshToken;
    await user.save();

    // 🍪 SET COOKIE
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return access token and user data
    const userData = {
      id: user._id,
      email: user.email,
      name: user.name,
      familyDetails: user.familyDetails,
    };

    res.json({ accessToken, user: userData });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// REFRESH
router.post("/refresh", async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.sendStatus(401);

    const user = await User.findOne({ refreshToken: token });
    if (!user) return res.sendStatus(403);

    jwt.verify(token, process.env.REFRESH_SECRET, (err, decoded) => {
      if (err) return res.sendStatus(403);

      const newAccessToken = generateAccessToken(user);
      
      // Return access token and user data
      const userData = {
        id: user._id,
        email: user.email,
        name: user.name,
        familyDetails: user.familyDetails,
      };
      
      res.json({ accessToken: newAccessToken, user: userData });
    });
  } catch (err) {
    res.sendStatus(403);
  }
});

// LOGOUT
router.post("/logout", async (req, res) => {
  const token = req.cookies.refreshToken;

  if (token) {
    await User.updateOne(
      { refreshToken: token },
      { $unset: { refreshToken: "" } }
    );
  }

  res.clearCookie("refreshToken");
  res.sendStatus(204);
});

// UPDATE PROFILE - Update name and family details
router.patch("/profile", authenticate, async (req, res) => {
  try {
    const { name, familyDetails } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Update name if provided
    if (name !== undefined) {
      user.name = name;
    }

    // Update family details if provided
    if (familyDetails) {
      if (familyDetails.maritalStatus !== undefined) {
        user.familyDetails.maritalStatus = familyDetails.maritalStatus;
      }
      if (familyDetails.spouseName !== undefined) {
        user.familyDetails.spouseName = familyDetails.spouseName;
      }
      if (familyDetails.numberOfChildren !== undefined) {
        user.familyDetails.numberOfChildren = familyDetails.numberOfChildren;
      }
      if (familyDetails.dependents !== undefined) {
        user.familyDetails.dependents = familyDetails.dependents;
      }
    }

    await user.save();

    // Return user data without password
    const userData = {
      id: user._id,
      email: user.email,
      name: user.name,
      familyDetails: user.familyDetails,
    };

    res.json({ message: "Profile updated successfully", user: userData });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET PROFILE - Get current user's profile
router.get("/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -refreshToken");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/profile", authenticate, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

module.exports = router;
