const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/restaurant";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const dishSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true, enum: ["Starter", "Main Course", "Dessert", "Drinks"] },
    price: { type: Number, required: true, min: 1 },
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Dish = mongoose.model("Dish", dishSchema);

module.exports = { connectDB, Dish };
