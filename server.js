
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const Result = require("./models/Result");
const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });

// Home API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BDG WIN API Server Running",
    version: "1.0.0"
  });
});

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "online",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected",
    server: "BDG-WIN-API"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});
