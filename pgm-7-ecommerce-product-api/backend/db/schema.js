const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/ecommerce";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true }
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

module.exports = { connectDB, Product };
