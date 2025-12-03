const router = require("express").Router();
const Note = require("../models/Note");
const { authMiddleware } = require("../middlewares/auth");

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

// GET /api/notes - Get all notes for the logged-in user
// THIS IS THE ROUTE THAT CURRENTLY HAS THE FLAW
router.get("/", async (req, res) => {
  // This currently finds all notes in the database.
  // It should only find notes owned by the logged in user.
  try {
    //const notes = await Note.find({});
    const notes = await Note.find({ user: req.user._id }); //THIS IS THE FIX
    res.json(notes);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Optional: get single note
router.get("/:id", async (req, res) => {
  try {
    //find the note to update
    const noteById = await Note.findById(req.params.id);

    if (!noteById) {
      return res.status(404).json({ error: "Note not found" });
    }

    if (noteById.user.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ error: "No note found for the current user" });
    }

    // const notes = await Note.findOne(); DO NOT DO THIS
    res.json(noteById);
  } catch (err) {
    res.status(500).json(err);
  }
});

// POST /api/notes - Create a new note
router.post("/", async (req, res) => {
  try {
    const note = await Note.create({
      ...req.body,
      // The user ID needs to be added here
      user: req.user._id,
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json(err);
  }
});

// PUT /api/notes/:id - Update a note
router.put("/:id", async (req, res) => {
  try {
    // This needs an authorization check

    //find the note to update
    const noteToUpdate = await Note.findById(req.params.id);

    //Check if the current user is the owner of the note
    if (req.user._id !== noteToUpdate.user.toString()) {
      return res
        .status(403)
        .json({ message: "User is not authorized to update this note" });
    }
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!note) {
      return res.status(404).json({ message: "No note found with this id!" });
    }
    res.json(note);
  } catch (err) {
    res.status(500).json(err);
  }
});

// DELETE /api/notes/:id - Delete a note
router.delete("/:id", async (req, res) => {
  try {
    //find the note to delete
    const notToDelete = await Note.findById(req.params.id);

    //Check if the current user is the owner of the note
    if (req.user._id !== notToDelete.user.toString()) {
      return res
        .status(403)
        .json({ message: "User is not authorized to delete this note" });
    }

    // This needs an authorization check
    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "No note found with this id!" });
    }

    res.json({ message: "Note deleted!" });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
