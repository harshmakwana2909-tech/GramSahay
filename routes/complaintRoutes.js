const express = require("express");
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
} = require("../controllers/complaintController");
const { protect, adminOnly } = require("../middleware/auth");
const { upload } = require("../config/cloudinary");

// All complaint routes require a logged-in user
router.post("/", protect, upload.single("photo"), createComplaint);
router.get("/", protect, getComplaints);
router.get("/:id", protect, getComplaintById);
router.patch("/:id/status", protect, adminOnly, updateComplaintStatus);
router.delete("/:id", protect, adminOnly, deleteComplaint);

module.exports = router;
