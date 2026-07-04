const crypto = require("crypto");

// Generates a random 6-digit numeric OTP as a string, e.g. "042917"
const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

// We never store the raw OTP in the DB - only a SHA-256 hash of it.
// This means even if the database is leaked, OTPs can't be read back.
const hashOtp = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

const OTP_EXPIRY_MINUTES = 5;

module.exports = { generateOtp, hashOtp, OTP_EXPIRY_MINUTES };
