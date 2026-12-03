
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const Result = require("./models/Result");
const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });

app.post("/api/results", async (req, res) => {
  try {
    const { period, number } = req.body;

    if (!period || number === undefined || number < 0 || number > 9 || !Number.isInteger(Number(number))) {
      return res.status(400).json({
        success: false,
        message: "Valid period and number (0-9) required"
      });
    }

    const size = Number(number) >= 5 ? "Big" : "Small";

    const result = await Result.create({
      period: String(period),
      number: Number(number),
      size
    });

    res.status(201).json({
      success: true,
      message: "Result saved successfully",
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.code === 11000
        ? "This period already exists"
        : error.message
    });
  }
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BDG WIN API Server Running",
    version: "1.0.0"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "online",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    server: "BDG-WIN-API"
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});
