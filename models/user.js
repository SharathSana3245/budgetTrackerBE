
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt for each expense
});

const budgetSchema = new mongoose.Schema({
  amount: {
    type: Number,
    required: true,
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12,
  },
  year: {
    type: Number,
    required: true,
  },
  monthName: {
    type: String,
    required: true,
  },
  monthYear: {
    type: String,
    required: true,
  },
}, {
  timestamps: true, // Adds createdAt and updatedAt for each budget
});

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    default: ""
  },
  familyDetails: {
    maritalStatus: {
      type: String,
      enum: ["Single", "Married", ""],
      default: ""
    },
    spouseName: {
      type: String,
      default: ""
    },
    numberOfChildren: {
      type: Number,
      default: 0
    },
    dependents: {
      type: Number,
      default: 0
    }
  },
  refreshToken: {
    type: String
  },
  expenses: [expenseSchema], // Array of expenses embedded in user
  budgets: [budgetSchema] // Array of budgets embedded in user
});

module.exports = mongoose.model("User", userSchema);
