const Complaint = require("../models/Complaint");
const { cloudinary } = require("../config/cloudinary");

// -----------------------------------------------------
// CREATE - citizen files a new complaint (optionally with photo)
// -----------------------------------------------------
const createComplaint = async (req, res) => {
  try {
    const { category, description, location } = req.body;

    if (!category || !description) {
      return res.status(400).json({ message: "Category and description are required" });
    }

    const complaint = new Complaint({
      user: req.user._id,
      category,
      description,
      location: location || "",
      // multer-storage-cloudinary attaches these when a file was uploaded
      photoUrl: req.file ? req.file.path : null,
      photoPublicId: req.file ? req.file.filename : null,
    });

    await complaint.save();

    return res.status(201).json({ message: "Complaint filed successfully", complaint });
  } catch (error) {
    console.error("createComplaint error:", error);
    return res.status(500).json({ message: "Failed to file complaint. Please try again." });
  }
};

// -----------------------------------------------------
// LIST - a citizen sees only their own complaints; an admin sees all
// -----------------------------------------------------
const getComplaints = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };

    const complaints = await Complaint.find(filter)
      .populate("user", "phone email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ complaints });
  } catch (error) {
    console.error("getComplaints error:", error);
    return res.status(500).json({ message: "Failed to fetch complaints." });
  }
};

// -----------------------------------------------------
// GET ONE - fetch a single complaint by id (owner or admin only)
// -----------------------------------------------------
const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate("user", "phone email");
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isOwner = complaint.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.status(200).json({ complaint });
  } catch (error) {
    console.error("getComplaintById error:", error);
    return res.status(500).json({ message: "Failed to fetch complaint." });
  }
};

// -----------------------------------------------------
// UPDATE STATUS - admin only (accept / in-progress / resolve / reject)
// -----------------------------------------------------
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "in_progress", "resolved", "rejected"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    complaint.status = status;
    await complaint.save();

    return res.status(200).json({ message: "Status updated", complaint });
  } catch (error) {
    console.error("updateComplaintStatus error:", error);
    return res.status(500).json({ message: "Failed to update status." });
  }
};

// -----------------------------------------------------
// DELETE - admin only, also cleans up the Cloudinary image if one exists
// -----------------------------------------------------
const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (complaint.photoPublicId) {
      await cloudinary.uploader.destroy(complaint.photoPublicId).catch(() => {
        // Non-fatal: proceed with DB deletion even if Cloudinary cleanup fails
      });
    }

    await complaint.deleteOne();

    return res.status(200).json({ message: "Complaint deleted" });
  } catch (error) {
    console.error("deleteComplaint error:", error);
    return res.status(500).json({ message: "Failed to delete complaint." });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
};
