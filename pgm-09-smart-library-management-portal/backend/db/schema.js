const mongoose = require("mongoose");

const MONGO_URL = "mongodb://127.0.0.1:27017/library";

async function connectDB() {
  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("Connected to MongoDB ->", MONGO_URL);
}

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    author: { type: String, required: true },
    category: { type: String, required: true },
    status: { type: String, default: "Available", enum: ["Available", "Issued"] }
  },
  { timestamps: true }
);

const Book = mongoose.model("Book", bookSchema);

module.exports = { connectDB, Book };
