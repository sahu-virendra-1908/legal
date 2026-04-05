const mongoose = require("mongoose");

const riskSchema = new mongoose.Schema({
  text: String,
  severity: {
    type: String,
    enum: ["low", "medium", "high"]
  }
});

const documentSchema = new mongoose.Schema({
  originalText: String,
  summary: String,
  hindi: String,
  risks: [riskSchema],
  clauses: [String],
  riskScore: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Document", documentSchema);