require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/user");

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const CATEGORIES = ["Food", "Transport", "Shopping", "Entertainment", "Bills", "Healthcare", "Other"];

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
};

const seedData = async () => {
  try {
    await connectDB();

    // Create or find test user
    const email = "test@example.com";
    const password = "password123";

    let user = await User.findOne({ email });

    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = await User.create({
        email,
        password: hashedPassword,
      });
      console.log("✅ Test user created:", email);
    } else {
      console.log("✅ Using existing user:", email);
      // Clear existing data
      user.expenses = [];
      user.budgets = [];
    }

    // Generate budgets and expenses for 2024, 2025, and 2026
    const years = [2024, 2025, 2026];
    
    console.log("\n📊 Adding budgets...");
    for (const year of years) {
      for (let month = 1; month <= 12; month++) {
        const budgetAmount = Math.floor(Math.random() * 5000) + 8000; // 8000-13000
        user.budgets.push({
          amount: budgetAmount,
          month: month,
          year: year,
          monthName: MONTH_NAMES[month - 1],
          monthYear: `${MONTH_NAMES[month - 1]} ${year}`,
        });
        console.log(`  - ${MONTH_NAMES[month - 1]} ${year}: $${budgetAmount}`);
      }
    }

    // Generate expenses for all years
    console.log("\n💰 Adding expenses...");
    for (const year of years) {
      for (let month = 1; month <= 12; month++) {
        const expensesPerMonth = Math.floor(Math.random() * 15) + 15; // 15-30 expenses per month
        
        for (let i = 0; i < expensesPerMonth; i++) {
          const day = Math.floor(Math.random() * 28) + 1;
          const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
          const amount = parseFloat((Math.random() * 800 + 5).toFixed(2)); // $5-$805
          
          const descriptions = {
            Food: ["Grocery shopping", "Restaurant dinner", "Lunch", "Coffee", "Fast food", "Breakfast", "Snacks", "Pizza delivery", "Sushi", "Chinese takeout"],
            Transport: ["Uber ride", "Gas", "Bus ticket", "Parking fee", "Car maintenance", "Train ticket", "Taxi", "Car wash", "Tolls", "Metro card"],
            Shopping: ["Clothes", "Electronics", "Books", "Home items", "Gifts", "Shoes", "Accessories", "Furniture", "Kitchen items", "Office supplies"],
            Entertainment: ["Movie tickets", "Concert", "Streaming service", "Games", "Sports event", "Theater", "Museum", "Amusement park", "Bowling", "Mini golf"],
            Bills: ["Electricity", "Internet", "Phone bill", "Water", "Insurance", "Cable TV", "Rent", "Mortgage", "HOA fees", "Property tax"],
            Healthcare: ["Pharmacy", "Doctor visit", "Gym membership", "Vitamins", "Dental", "Eye exam", "Prescription", "Chiropractor", "Massage", "Therapy"],
            Other: ["Miscellaneous", "Personal care", "Pet supplies", "Donations", "Repairs", "Haircut", "Laundry", "Cleaning", "Subscription", "License renewal"]
          };

          const description = descriptions[category][Math.floor(Math.random() * descriptions[category].length)];

          user.expenses.push({
            amount,
            category,
            date: new Date(year, month - 1, day),
            description,
          });
        }
        console.log(`  - ${MONTH_NAMES[month - 1]} ${year}: ${expensesPerMonth} expenses added`);
      }
    }

    await user.save();

    console.log("\n✅ Seed completed successfully!");
    console.log(`\n📧 Login with:`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log(`\n📈 Summary:`);
    console.log(`   Budgets: ${user.budgets.length}`);
    console.log(`   Expenses: ${user.expenses.length}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
