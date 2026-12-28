const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/weather";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const citySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    note: { type: String, default: "" }
  },
  { timestamps: true }
);

const City = mongoose.model("City", citySchema);

module.exports = { connectDB, City };
