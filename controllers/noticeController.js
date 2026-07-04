const Notice = require("../models/Notice");

// LIST - public to any logged-in user
const getNotices = async (req, res) => {
  try {
    const notices = await Notice.find().populate("postedBy", "email").sort({ createdAt: -1 });
    return res.status(200).json({ notices });
  } catch (error) {
    console.error("getNotices error:", error);
    return res.status(500).json({ message: "Failed to fetch notices." });
  }
};

// CREATE - admin only
const createNotice = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const notice = new Notice({
      title,
      description,
      postedBy: req.user._id,
    });

    await notice.save();

    return res.status(201).json({ message: "Notice published", notice });
  } catch (error) {
    console.error("createNotice error:", error);
    return res.status(500).json({ message: "Failed to create notice." });
  }
};

// DELETE - admin only
const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ message: "Notice not found" });
    }

    await notice.deleteOne();

    return res.status(200).json({ message: "Notice removed" });
  } catch (error) {
    console.error("deleteNotice error:", error);
    return res.status(500).json({ message: "Failed to delete notice." });
  }
};

module.exports = { getNotices, createNotice, deleteNotice };
