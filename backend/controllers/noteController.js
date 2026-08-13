const Note = require("../models/Note");

// CREATE NOTE
const createNote = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    const note = await Note.create({
      title,
      content,
      category: category || "General",
      tags: Array.isArray(tags) ? tags : [],
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Note created successfully",
      note,
    });
  } catch (error) {
    console.error("Create Note Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while creating note",
    });
  }
};

// GET ALL NOTES
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user._id,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    console.error("Get Notes Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching notes",
    });
  }
};

// GET SINGLE NOTE
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    console.error("Get Note Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching note",
    });
  }
};

// UPDATE NOTE
const updateNote = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;

    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    if (title !== undefined) {
      note.title = title;
    }

    if (content !== undefined) {
      note.content = content;
    }

    if (category !== undefined) {
      note.category = category;
    }

    if (tags !== undefined) {
      note.tags = Array.isArray(tags) ? tags : [];
    }

    await note.save();

    res.status(200).json({
      success: true,
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    console.error("Update Note Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while updating note",
    });
  }
};

// DELETE NOTE
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Note deleted successfully",
    });
  } catch (error) {
    console.error("Delete Note Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while deleting note",
    });
  }
};

// PIN / UNPIN NOTE
const togglePinNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    note.isPinned = !note.isPinned;

    await note.save();

    res.status(200).json({
      success: true,
      message: note.isPinned
        ? "Note pinned successfully"
        : "Note unpinned successfully",
      note,
    });
  } catch (error) {
    console.error("Toggle Pin Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while pinning note",
    });
  }
};

// ARCHIVE / UNARCHIVE NOTE
const toggleArchiveNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    note.isArchived = !note.isArchived;

    await note.save();

    res.status(200).json({
      success: true,
      message: note.isArchived
        ? "Note archived successfully"
        : "Note unarchived successfully",
      note,
    });
  } catch (error) {
    console.error("Toggle Archive Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while archiving note",
    });
  }
};

module.exports = {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
  togglePinNote,
  toggleArchiveNote,
};