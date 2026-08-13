const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  togglePinNote,
  toggleArchiveNote,
} = require("../controllers/noteController");

const router = express.Router();

// Create note
router.post("/", protect, createNote);

// Get all notes
router.get("/", protect, getNotes);

// Get single note
router.get("/:id", protect, getNoteById);

// Update note
router.put("/:id", protect, updateNote);

// Delete note
router.delete("/:id", protect, deleteNote);

// Pin / Unpin
router.patch("/:id/pin", protect, togglePinNote);

// Archive / Unarchive
router.patch("/:id/archive", protect, toggleArchiveNote);

module.exports = router;