
const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  period: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  number: {
    type: Number,
    required: true,
    min: 0,
    max: 9
  },
  size: {
    type: String,
    enum: ["Big", "Small"],
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Result", resultSchema);
