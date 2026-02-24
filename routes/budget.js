const express = require("express");
const User = require("../models/user");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// All routes are protected - user must be logged in
router.use(authenticate);

// CREATE - Add new monthly budget
router.post("/", async (req, res) => {
  try {
    const { amount, month, year, monthName, monthYear } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Check if budget already exists for this month/year
    const existingBudget = user.budgets.find(
      (b) => b.month === month && b.year === year
    );

    if (existingBudget) {
      return res.status(400).json({ 
        message: "Budget already exists for this month",
        budget: existingBudget 
      });
    }

    user.budgets.push({
      amount,
      month,
      year,
      monthName,
      monthYear,
    });

    await user.save();

    const newBudget = user.budgets[user.budgets.length - 1];
    res.status(201).json(newBudget);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// READ - Get all budgets for logged-in user
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Sort by year and month, newest first
    const budgets = user.budgets.sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return b.month - a.month;
    });

    // Convert to object format like { "2026-1": {...}, "2026-2": {...} }
    const budgetsObject = {};
    budgets.forEach((budget) => {
      const key = `${budget.year}-${budget.month}`;
      budgetsObject[key] = budget;
    });

    res.json(budgetsObject);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// READ - Get single budget by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const budget = user.budgets.id(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE - Update budget by ID
router.patch("/:id", async (req, res) => {
  try {
    const { amount, month, year, monthName, monthYear } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const budget = user.budgets.id(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    // If changing month/year, check for duplicates
    if ((month !== undefined && month !== budget.month) || 
        (year !== undefined && year !== budget.year)) {
      const newMonth = month !== undefined ? month : budget.month;
      const newYear = year !== undefined ? year : budget.year;
      
      const duplicate = user.budgets.find(
        (b) => b._id.toString() !== req.params.id && 
               b.month === newMonth && 
               b.year === newYear
      );

      if (duplicate) {
        return res.status(400).json({ 
          message: "Budget already exists for this month/year" 
        });
      }
    }

    // Update fields
    if (amount !== undefined) budget.amount = amount;
    if (month !== undefined) budget.month = month;
    if (year !== undefined) budget.year = year;
    if (monthName !== undefined) budget.monthName = monthName;
    if (monthYear !== undefined) budget.monthYear = monthYear;

    await user.save();

    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE - Delete budget
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const budget = user.budgets.id(req.params.id);

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    budget.deleteOne();
    await user.save();

    res.json({ message: "Budget deleted", budget });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
