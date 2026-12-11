
const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    jobDescription: {
      type: String,
      required: true,
      trim: true
    },

    userSkills: {
      type: [String],
      required: true
    },

    matchedSkills: {
      type: [String],
      default: []
    },

    missingSkills: {
      type: [String],
      default: []
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    eligibilityStatus: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Analysis", analysisSchema);
