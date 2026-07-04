const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { generateOtp, hashOtp, OTP_EXPIRY_MINUTES } = require("../utils/otp");
const { sendOtpEmail } = require("../utils/sendEmail");

const PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

// -----------------------------------------------------
// STEP 1: Send OTP to email
// Works for both first-time signup and returning login.
// If the phone number is new, we create the user record now (unverified).
// -----------------------------------------------------
const sendOtp = async (req, res) => {
  try {
    const { phone, email } = req.body;

    if (!phone || !PHONE_REGEX.test(phone)) {
      return res.status(400).json({ message: "Enter a valid 10-digit mobile number starting with 6-9" });
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    let user = await User.findOne({ phone });

    if (!user) {
      user = new User({ phone, email, role: "user" });
    } else {
      // Allow email to be updated if user re-enters a different one
      user.email = email;
    }

    const otp = generateOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    user.otpAttempts = 0;
    await user.save();

    await sendOtpEmail(email, otp);

    return res.status(200).json({
      message: `OTP sent to ${email}. Valid for ${OTP_EXPIRY_MINUTES} minutes.`,
    });
  } catch (error) {
    console.error("sendOtp error:", error);
    return res.status(500).json({ message: "Failed to send OTP. Please try again." });
  }
};

// -----------------------------------------------------
// STEP 2: Verify OTP -> issue JWT
// -----------------------------------------------------
const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ message: "Phone and OTP are required" });
    }

    const user = await User.findOne({ phone });
    if (!user || !user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({ message: "No OTP request found. Please request a new OTP." });
    }

    if (user.otpAttempts >= 5) {
      return res.status(429).json({ message: "Too many incorrect attempts. Please request a new OTP." });
    }

    if (user.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: "OTP expired. Please request a new one." });
    }

    if (hashOtp(otp) !== user.otpHash) {
      user.otpAttempts += 1;
      await user.save();
      return res.status(400).json({ message: "Incorrect OTP. Please try again." });
    }

    // Success - clear OTP fields, mark verified
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;
    user.isVerified = true;
    await user.save();

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        phone: user.phone,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("verifyOtp error:", error);
    return res.status(500).json({ message: "Failed to verify OTP. Please try again." });
  }
};

// -----------------------------------------------------
// Admin login - fixed email + password (panchayat officials are a known small set)
// Seed the admin account once using seedAdmin.js
// -----------------------------------------------------
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const admin = await User.findOne({ email: email.toLowerCase(), role: "admin" }).select("+passwordHash");
    if (!admin || !admin.passwordHash) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const token = generateToken(admin);

    return res.status(200).json({
      message: "Admin login successful",
      token,
      user: {
        id: admin._id,
        phone: admin.phone,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("adminLogin error:", error);
    return res.status(500).json({ message: "Admin login failed. Please try again." });
  }
};

// -----------------------------------------------------
// GET current logged-in user (used by frontend on refresh to restore session)
// -----------------------------------------------------
const getMe = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

module.exports = { sendOtp, verifyOtp, adminLogin, getMe };
