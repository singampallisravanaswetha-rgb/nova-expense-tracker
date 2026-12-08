
const express = require("express");
const router = express.Router();

const Budget = require("../models/Budget");
const protect = require("../middleware/authMiddleware");

// Get monthly budget
router.get("/:month/:year", protect, async (req, res) => {
  try {
    const month = Number(req.params.month);
    const year = Number(req.params.year);

    const budget = await Budget.findOne({
      user: req.user._id,
      month,
      year,
    });

    res.json(budget || null);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create or update monthly budget
router.post("/", protect, async (req, res) => {
  try {
    const { month, year, amount } = req.body;

    if (
      !Number.isInteger(Number(month)) ||
      Number(month) < 1 ||
      Number(month) > 12 ||
      !Number.isInteger(Number(year)) ||
      Number(year) < 2000 ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Please provide valid month, year and budget amount",
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.user._id,
        month: Number(month),
        year: Number(year),
      },
      {
        $set: { amount: Number(amount) },
        $setOnInsert: {
          user: req.user._id,
          month: Number(month),
          year: Number(year),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      message: "Monthly budget saved successfully",
      budget,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
