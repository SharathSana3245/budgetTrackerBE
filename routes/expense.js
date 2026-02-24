const express = require("express");
const User = require("../models/user");
const authenticate = require("../middlewares/authenticate");

const router = express.Router();

// All routes are protected - user must be logged in
router.use(authenticate);

// CREATE - Add new expense
router.post("/", async (req, res) => {
  try {
    const { amount, category, date, description } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.expenses.push({
      amount,
      category,
      date,
      description,
    });

    await user.save();

    const newExpense = user.expenses[user.expenses.length - 1];
    res.status(201).json(newExpense);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// READ - Get all expenses for logged-in user
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Sort by date, newest first
    const expenses = user.expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// READ - Get single expense by ID
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const expense = user.expenses.id(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// UPDATE - Update expense
router.patch("/:id", async (req, res) => {
  try {
    const { amount, category, date, description } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const expense = user.expenses.id(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    // Update fields
    if (amount !== undefined) expense.amount = amount;
    if (category !== undefined) expense.category = category;
    if (date !== undefined) expense.date = date;
    if (description !== undefined) expense.description = description;

    await user.save();

    res.json(expense);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE - Delete expense
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const expense = user.expenses.id(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    expense.deleteOne(); // Remove from array
    await user.save();

    res.json({ message: "Expense deleted", expense });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ANALYTICS - Get expenses summary (optional bonus feature)
router.get("/analytics/summary", async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const expenses = user.expenses;

    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const byCategory = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    res.json({
      total,
      count: expenses.length,
      byCategory,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
