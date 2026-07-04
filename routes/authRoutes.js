const express = require("express");
const router = express.Router();
const { sendOtp, verifyOtp, adminLogin, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/admin-login", adminLogin);
router.get("/me", protect, getMe);

module.exports = router;
