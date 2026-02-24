require("dotenv").config(); // MUST be first

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const connectDB = require("./db");
const User = require("./models/user");
const authenticate=require("./middlewares/authenticate")

const authRoutes = require("./routes/auth");
const expenseRoutes = require("./routes/expense");
const budgetRoutes = require("./routes/budget");

const app = express();

// Connect DB
connectDB();

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/budgets", budgetRoutes);


app.listen(4000, () => console.log("Server running on port 4000"));
