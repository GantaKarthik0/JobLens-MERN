
const express = require("express");
const router = express.Router();

const Analysis = require("../models/Analysis");
const protect = require("../middleware/auth.middleware");

// Save a new job analysis
router.post("/", protect, async (req, res) => {
  try {
    const {
      jobDescription,
      userSkills,
      matchedSkills,
      missingSkills,
      score,
      eligibilityStatus
    } = req.body;

    if (
      !jobDescription ||
      !Array.isArray(userSkills) ||
      typeof score !== "number" ||
      !eligibilityStatus
    ) {
      return res.status(400).json({
        message: "Please provide valid analysis details."
      });
    }

    const analysis = await Analysis.create({
      userId: req.user.id,
      jobDescription,
      userSkills,
      matchedSkills,
      missingSkills,
      score,
      eligibilityStatus
    });

    res.status(201).json({
      message: "Analysis saved successfully",
      analysis
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save analysis",
      error: error.message
    });
  }
});

// Get only the logged-in user's analyses
router.get("/", protect, async (req, res) => {
  try {
    const analyses = await Analysis.find({
      userId: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json(analyses);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch analyses",
      error: error.message
    });
  }
});

// Delete only the logged-in user's analysis
router.delete("/:id", protect, async (req, res) => {
  try {
    const deletedAnalysis = await Analysis.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!deletedAnalysis) {
      return res.status(404).json({
        message: "Analysis not found"
      });
    }

    res.status(200).json({
      message: "Analysis deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete analysis",
      error: error.message
    });
  }
});

module.exports = router;
