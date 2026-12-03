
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
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.error("MongoDB Error:", error.message));

// Home API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BDG WIN API Server Running",
    version: "1.0.0"
  });
});

// Add Result API
app.post("/api/results", async (req, res) => {
  try {
    const { period, number } = req.body || {};

    if (!period || number === undefined || number === null) {
      return res.status(400).json({
        success: false,
        message: "Period and number are required"
      });
    }

    const num = Number(number);

    if (!Number.isInteger(num) || num < 0 || num > 9) {
      return res.status(400).json({
        success: false,
        message: "Number must be between 0 and 9"
      });
    }

    const result = await Result.create({
      period: String(period).trim(),
      number: num,
      size: num >= 5 ? "Big" : "Small"
    });

    res.status(201).json({
      success: true,
      message: "Result saved successfully",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.code === 11000
        ? "This period already exists"
        : error.message
    });
  }
});

// Get All Results API
app.get("/api/results", async (req, res) => {
  try {
    const results = await Result.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: results.length,
      data: results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get Single Result API
app.get("/api/results/:period", async (req, res) => {
  try {
    const result = await Result.findOne({
      period: req.params.period
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
 }); 
// Update Result API
app.put("/api/results/:period", async (req, res) => {
  try {
    const { number } = req.body || {};

    if (number === undefined || number === null) {
      return res.status(400).json({
        success: false,
        message: "Number is required"
      });
    }

    const num = Number(number);

    if (!Number.isInteger(num) || num < 0 || num > 9) {
      return res.status(400).json({
        success: false,
        message: "Number must be between 0 and 9"
      });
    }

    const result = await Result.findOneAndUpdate(
      { period: req.params.period },
      {
        number: num,
        size: num >= 5 ? "Big" : "Small"
      },
      { new: true, runValidators: true }
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    res.json({
      success: true,
      message: "Result updated successfully",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// Delete Result API
app.delete("/api/results/:period", async (req, res) => {
  try {
    const result = await Result.findOneAndDelete({
      period: req.params.period
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    res.json({
      success: true,
      message: "Result deleted successfully",
      data: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// Dashboard API
app.get("/api/dashboard", async (req, res) => {
  try {
    const totalResults = await Result.countDocuments();

    const latestResult = await Result.findOne()
      .sort({ createdAt: -1 });

    const last10Results = await Result.find()
      .sort({ createdAt: -1 })
      .limit(10);

    const bigCount = await Result.countDocuments({
      size: "Big"
    });

    const smallCount = await Result.countDocuments({
      size: "Small"
    });

    const bigPercentage = totalResults > 0
      ? Number(((bigCount / totalResults) * 100).toFixed(2))
      : 0;

    const smallPercentage = totalResults > 0
      ? Number(((smallCount / totalResults) * 100).toFixed(2))
      : 0;

    const trend = last10Results.length > 0
      ? last10Results[0].size
      : "No Data";

    res.json({
      success: true,
      dashboard: {
        totalResults,
        latestResult,
        last10Results,
        bigCount,
        smallCount,
        bigPercentage,
        smallPercentage,
        currentTrend: trend
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});
// Health Check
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

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});
