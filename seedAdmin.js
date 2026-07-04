// Run this ONCE after setting up MongoDB Atlas and .env to create the first
// panchayat admin account.
//
// Usage:  node seedAdmin.js
//
// It reads ADMIN_EMAIL and ADMIN_PASSWORD from .env, hashes the password,
// and creates (or updates) a single admin user document.

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");

const seed = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before seeding.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let admin = await User.findOne({ email: email.toLowerCase(), role: "admin" });

  if (admin) {
    admin.passwordHash = passwordHash;
    await admin.save();
    console.log(`Existing admin updated: ${email}`);
  } else {
    admin = new User({
      phone: "9999999999", // placeholder, admins log in with email+password, not OTP
      email: email.toLowerCase(),
      role: "admin",
      isVerified: true,
      passwordHash,
    });
    await admin.save();
    console.log(`New admin created: ${email}`);
  }

  console.log("Done. You can now log in on the admin panel with this email + password.");
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
